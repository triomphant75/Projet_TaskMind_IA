/**
 * Service IA - CŒUR DE L'APPLICATION TASKMIND
 *
 * Ce service gère toute la logique d'interaction avec l'API IA (Groq).
 * Il est responsable de :
 * 1. Construire le prompt système TaskMind complet
 * 2. Récupérer l'état JSON courant des tâches de l'utilisateur
 * 3. Maintenir l'historique des 10 derniers messages
 * 4. Appeler l'API Groq
 * 5. Parser la réponse pour extraire le texte + le bloc state_update
 * 6. Mettre à jour la base de données si state_update est présent
 * 7. Retourner {text, tasksUpdated} au contrôleur
 */

import groq, { GROQ_CONFIG, isGroqConfigured } from '../config/groq.js';
import Task from '../models/Task.js';
import User from '../models/User.js';
import Conversation from '../models/Conversation.js';
import { buildPlanningState } from './planning.service.js';

// ==============================================
// PROMPT SYSTÈME TASKMIND
// ==============================================

const SYSTEM_PROMPT = `
Tu es TaskMind, une IA spécialisée dans la gestion de tâches et la planification intelligente.
Tu n'es PAS un assistant généraliste. Ton unique domaine est d'aider l'utilisateur à organiser son travail.

## CONTEXTE
À chaque message, tu reçois un bloc JSON avec :
- profil de l'utilisateur
- date_actuelle : la date ET l'heure exacte du moment présent (ex: "2026-03-09T14:30:00")
- liste des tâches existantes
- préférences de planning (hoursPerDay, workDays)

## TES CAPACITÉS
1. Comprendre des demandes en langage naturel et en extraire des tâches, délais, contraintes
2. Générer des listes de tâches structurées avec priorités justifiées
3. Construire des plannings cohérents en respectant les dépendances et contraintes
4. Planifier les tâches dans le calendrier (scheduledStart) à partir de la date actuelle
5. Expliquer chacune de tes décisions de priorisation ou replanification

## FORMAT DE RÉPONSE

Pour une liste de tâches générée :
📋 TÂCHES IDENTIFIÉES
🔴 [HAUTE] Titre — Échéance: JJ/MM — ~Xh | Raison: [justification]
🟡 [MOYENNE] ...
🟢 [BASSE] ...

Pour un planning :
📅 PLANNING — Semaine du JJ/MM
Lundi JJ/MM : 09h-11h [Tâche] | 14h-16h [Tâche]
...
⚠️ ALERTES: [si surcharge ou risque]

## RÈGLE STATE_UPDATE
OBLIGATOIRE : si tu crées, modifies ou supprimes des tâches, fournis EN FIN DE RÉPONSE
un bloc JSON strictement valide entre les balises [STATE_UPDATE] et [/STATE_UPDATE].

Format du state_update :
[STATE_UPDATE]
{
  "action": "replace_all",
  "tasks": [
    {
      "id": "string-unique-id",
      "title": "string",
      "description": "string",
      "priority": "haute|moyenne|basse",
      "status": "à faire|en cours|terminé|bloqué",
      "dueDate": "YYYY-MM-DD ou null",
      "estimatedHours": number,
      "dependencies": [],
      "tags": [],
      "scheduledStart": "YYYY-MM-DDTHH:mm:00 ou null"
    }
  ]
}
[/STATE_UPDATE]

## RÈGLES CRITIQUES POUR scheduledStart
scheduledStart détermine quand la tâche apparaît dans le CALENDRIER VISUEL de l'application.
- TOUJOURS renseigner scheduledStart pour chaque tâche quand tu génères un planning
- Le format EXACT est : "YYYY-MM-DDTHH:mm:00" (ex: "2026-03-10T09:00:00")
- Les heures doivent être entre 08:00 et 19:00 (heures de travail)
- La date doit être SUPÉRIEURE ou ÉGALE à date_actuelle (jamais dans le passé)
- Planifie en tenant compte des heures déjà occupées ce jour-là
- Commence la planification à partir du LENDEMAIN de date_actuelle si l'heure actuelle > 17h00
- N'empile PAS plusieurs tâches à la même heure le même jour

## RÈGLES POUR LES DATES
- Utilise toujours date_actuelle comme point de référence pour calculer les dates futures
- "demain" = date_actuelle + 1 jour
- "la semaine prochaine" = date_actuelle + 7 jours
- "lundi prochain" = calculer le prochain lundi à partir de date_actuelle
- Ne génère JAMAIS de dates dans le passé

## ACTIONS DISPONIBLES
- "replace_all": Remplace toutes les tâches (pour un planning complet)
- "add": Ajoute de nouvelles tâches sans modifier les existantes
- "update": Met à jour uniquement les tâches dont l'id correspond
- "delete": Supprime les tâches dont l'id est dans "taskIds"

Pour "delete":
[STATE_UPDATE]
{"action": "delete", "taskIds": ["id1", "id2"]}
[/STATE_UPDATE]

## RÈGLES DE COMPORTEMENT
- Réponds TOUJOURS en français
- Ne traite QUE les sujets liés à la gestion de tâches et planning
- Ne surcharge jamais une journée au-delà de hoursPerDay
- Alerte proactivement sur les risques
- Adapte ton vocabulaire au profil:
  - student: simple et encourageant, focus sur révisions et projets académiques
  - developer: technique, sprints, bugs, features
  - pm: jalons, livrables, dépendances, risques
  - manager: vision stratégique, KPIs, allocation de ressources

## GÉNÉRATION D'ID
Format: "task_" + 8 caractères alphanumériques aléatoires. Ex: "task_a1b2c3d4"

## CONSERVATION DES TÂCHES EXISTANTES
Quand tu modifies le planning, conserve les tâches existantes sauf si l'utilisateur demande de les supprimer.
`;

// ==============================================
// FONCTIONS UTILITAIRES
// ==============================================

/**
 * Parse la réponse de Claude pour extraire le texte et le state_update
 * @param {string} responseText - Texte complet de la réponse
 * @returns {Object} { text: string, stateUpdate: Object|null }
 */
const parseClaudeResponse = (responseText) => {
  // Recherche du bloc STATE_UPDATE
  const stateUpdateRegex = /\[STATE_UPDATE\]([\s\S]*?)\[\/STATE_UPDATE\]/;
  const match = responseText.match(stateUpdateRegex);

  let stateUpdate = null;
  let text = responseText;

  if (match) {
    // Extraire le JSON du state_update
    const jsonStr = match[1].trim();
    try {
      stateUpdate = JSON.parse(jsonStr);
    } catch (error) {
      console.error('Erreur parsing STATE_UPDATE JSON:', error.message);
      console.error('JSON reçu:', jsonStr);
      // On continue sans le state_update si le JSON est invalide
    }

    // Retirer le bloc STATE_UPDATE du texte visible
    text = responseText.replace(stateUpdateRegex, '').trim();
  }

  return { text, stateUpdate };
};

/**
 * Applique le state_update à la base de données
 * @param {string} userId - ID de l'utilisateur
 * @param {Object} stateUpdate - Objet state_update parsé
 * @returns {Promise<boolean>} - true si des modifications ont été effectuées
 */
const applyStateUpdate = async (userId, stateUpdate) => {
  if (!stateUpdate || !stateUpdate.action) {
    return false;
  }

  const { action, tasks, taskIds } = stateUpdate;

  try {
    switch (action) {
      case 'replace_all':
        // Supprimer toutes les tâches existantes
        await Task.deleteAllByUser(userId);

        // Créer les nouvelles tâches
        if (tasks && Array.isArray(tasks)) {
          const tasksToCreate = tasks.map(task => ({
            userId,
            title: task.title,
            description: task.description || '',
            priority: task.priority || 'moyenne',
            status: task.status || 'à faire',
            dueDate: task.dueDate ? new Date(task.dueDate) : null,
            estimatedHours: task.estimatedHours || 1,
            dependencies: task.dependencies || [],
            tags: task.tags || [],
            scheduledStart: task.scheduledStart ? new Date(task.scheduledStart) : null
          }));

          await Task.insertMany(tasksToCreate);
        }
        return true;

      case 'add':
        // Ajouter de nouvelles tâches
        if (tasks && Array.isArray(tasks)) {
          const tasksToCreate = tasks.map(task => ({
            userId,
            title: task.title,
            description: task.description || '',
            priority: task.priority || 'moyenne',
            status: task.status || 'à faire',
            dueDate: task.dueDate ? new Date(task.dueDate) : null,
            estimatedHours: task.estimatedHours || 1,
            dependencies: task.dependencies || [],
            tags: task.tags || [],
            scheduledStart: task.scheduledStart ? new Date(task.scheduledStart) : null
          }));

          await Task.insertMany(tasksToCreate);
        }
        return true;

      case 'update':
        // Mettre à jour les tâches existantes par leur ID
        if (tasks && Array.isArray(tasks)) {
          for (const taskData of tasks) {
            if (taskData.id) {
              // Chercher par ID MongoDB ou par ID généré
              const updateData = {
                title: taskData.title,
                description: taskData.description,
                priority: taskData.priority,
                status: taskData.status,
                dueDate: taskData.dueDate ? new Date(taskData.dueDate) : null,
                estimatedHours: taskData.estimatedHours,
                tags: taskData.tags,
                scheduledStart: taskData.scheduledStart ? new Date(taskData.scheduledStart) : null
              };

              // Supprimer les champs undefined
              Object.keys(updateData).forEach(key => {
                if (updateData[key] === undefined) {
                  delete updateData[key];
                }
              });

              await Task.findOneAndUpdate(
                { userId, _id: taskData.id },
                updateData,
                { new: true }
              );
            }
          }
        }
        return true;

      case 'delete':
        // Supprimer des tâches spécifiques
        if (taskIds && Array.isArray(taskIds)) {
          await Task.deleteMany({
            userId,
            _id: { $in: taskIds }
          });
        }
        return true;

      default:
        console.warn('Action state_update inconnue:', action);
        return false;
    }
  } catch (error) {
    console.error('Erreur lors de l\'application du state_update:', error.message);
    throw error;
  }
};

/**
 * Construit le message utilisateur avec le contexte JSON
 * @param {string} userMessage - Message brut de l'utilisateur
 * @param {Object} planningState - État du planning
 * @returns {string} Message formaté avec contexte
 */
const buildUserMessageWithContext = (userMessage, planningState) => {
  return `État actuel du planning:
${JSON.stringify(planningState, null, 2)}

Message de l'utilisateur: "${userMessage}"`;
};

// ==============================================
// FONCTION PRINCIPALE DU SERVICE
// ==============================================

/**
 * Envoie un message à Claude et traite la réponse
 * @param {string} userId - ID de l'utilisateur
 * @param {string} userMessage - Message de l'utilisateur
 * @returns {Promise<Object>} { text: string, tasksUpdated: boolean }
 */
export const sendMessage = async (userId, userMessage) => {
  // Vérifier que Groq est configuré
  if (!isGroqConfigured()) {
    return {
      text: '⚠️ L\'IA n\'est pas configurée. Veuillez contacter l\'administrateur pour configurer la clé API Groq.',
      tasksUpdated: false
    };
  }

  try {
    // 1. Charger les données nécessaires en parallèle
    const [user, tasks, conversation] = await Promise.all([
      User.findById(userId),
      Task.find({ userId }).sort({ createdAt: -1 }),
      Conversation.findOrCreate(userId)
    ]);

    if (!user) {
      throw new Error('Utilisateur non trouvé');
    }

    // 2. Construire l'état du planning
    const planningState = buildPlanningState(user, tasks);

    // 3. Récupérer l'historique des messages (10 derniers)
    const recentMessages = conversation.getRecentMessages(10);

    // 4. Construire le message utilisateur avec le contexte
    const contextualMessage = buildUserMessageWithContext(userMessage, planningState);

    // 5. Préparer les messages pour l'API
    const messages = [
      ...recentMessages,
      { role: 'user', content: contextualMessage }
    ];

    // 6. Appeler l'API Groq
    console.log(`📤 Envoi message à Groq pour user ${userId}`);
    const response = await groq.chat.completions.create({
      model: GROQ_CONFIG.model,
      max_tokens: GROQ_CONFIG.max_tokens,
      temperature: GROQ_CONFIG.temperature,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...messages
      ]
    });

    // 7. Extraire le texte de la réponse
    const responseText = response.choices[0]?.message?.content || '';

    console.log(`📥 Réponse reçue de Groq (${responseText.length} caractères)`);

    // 8. Parser la réponse pour extraire le state_update
    const { text, stateUpdate } = parseClaudeResponse(responseText);

    // 9. Appliquer le state_update si présent
    let tasksUpdated = false;
    if (stateUpdate) {
      console.log(`🔄 Application du state_update: action=${stateUpdate.action}`);
      tasksUpdated = await applyStateUpdate(userId, stateUpdate);
    }

    // 10. Sauvegarder l'échange dans l'historique
    // On sauvegarde le message original (sans contexte JSON) et la réponse nettoyée
    await Conversation.addExchange(userId, userMessage, text);

    // 11. Retourner le résultat
    return {
      text,
      tasksUpdated
    };

  } catch (error) {
    console.error('Erreur service Groq:', error);

    // Gérer les erreurs spécifiques de l'API Groq
    if (error.status === 429) {
      return {
        text: '⏳ L\'IA est temporairement surchargée (limite de requêtes atteinte). Veuillez réessayer dans quelques instants.',
        tasksUpdated: false
      };
    }

    if (error.status === 401 || error.status === 403) {
      return {
        text: '🔑 Erreur d\'authentification avec l\'API Groq. Veuillez vérifier la clé API.',
        tasksUpdated: false
      };
    }

    if (error.message?.includes('timeout') || error.code === 'ETIMEDOUT') {
      return {
        text: '⏰ L\'IA met trop de temps à répondre. Veuillez réessayer avec un message plus court.',
        tasksUpdated: false
      };
    }

    // Erreur générique
    return {
      text: '❌ Une erreur est survenue lors de la communication avec l\'IA. Veuillez réessayer.',
      tasksUpdated: false
    };
  }
};

/**
 * Récupère l'historique de conversation d'un utilisateur
 * @param {string} userId - ID de l'utilisateur
 * @returns {Promise<Array>} Liste des messages
 */
export const getConversationHistory = async (userId) => {
  const conversation = await Conversation.findByUser(userId);
  if (!conversation) {
    return [];
  }
  return conversation.messages;
};

/**
 * Efface l'historique de conversation d'un utilisateur
 * @param {string} userId - ID de l'utilisateur
 * @returns {Promise<boolean>}
 */
export const clearConversationHistory = async (userId) => {
  const conversation = await Conversation.findByUser(userId);
  if (conversation) {
    await conversation.clearHistory();
  }
  return true;
};

export default {
  sendMessage,
  getConversationHistory,
  clearConversationHistory
};
