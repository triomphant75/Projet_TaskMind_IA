/**
 * Service de Planning
 * Construit l'état JSON du planning pour le contexte de l'IA
 */

// ==============================================
// CONSTRUCTION DE L'ÉTAT DU PLANNING
// ==============================================

/**
 * Construit l'objet d'état du planning pour le contexte Claude
 * @param {Object} user - Utilisateur avec ses préférences
 * @param {Array} tasks - Liste des tâches de l'utilisateur
 * @returns {Object} État du planning au format JSON
 */
export const buildPlanningState = (user, tasks) => {
  // Date et heure actuelles précises (pour que l'IA calcule les dates futures correctement)
  const now = new Date();
  // Format: "2026-03-09T14:30:00" — sans les millisecondes ni le Z pour rester lisible
  const dateActuelle = now.toISOString().replace(/\.\d{3}Z$/, '');

  // Transformer les tâches au format attendu par l'IA
  const formattedTasks = tasks.map(task => ({
    id: task._id.toString(),
    title: task.title,
    description: task.description || '',
    priority: task.priority,
    status: task.status,
    dueDate: task.dueDate ? task.dueDate.toISOString().split('T')[0] : null,
    estimatedHours: task.estimatedHours,
    dependencies: task.dependencies.map(dep => dep.toString()),
    tags: task.tags,
    scheduledStart: task.scheduledStart ? task.scheduledStart.toISOString() : null
  }));

  // Calculer le prochain jour ouvré (pour guider l'IA)
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const prochainJourOuvre = tomorrow.toISOString().replace(/\.\d{3}Z$/, '');

  // Heures déjà occupées aujourd'hui (pour éviter les chevauchements)
  const todayStr = now.toISOString().split('T')[0];
  const heuresOccupeesAujourdhui = formattedTasks
    .filter(t => t.scheduledStart && t.scheduledStart.startsWith(todayStr))
    .map(t => ({
      debut: t.scheduledStart,
      fin_estimee: t.scheduledStart, // L'IA calculera la fin avec estimatedHours
      duree: t.estimatedHours
    }));

  // Construire l'objet d'état
  return {
    profil: user.profile,
    date_actuelle: dateActuelle,
    prochain_jour_ouvre: prochainJourOuvre,
    heures_occupees_aujourd_hui: heuresOccupeesAujourdhui,
    taches: formattedTasks,
    preferences: {
      hoursPerDay: user.preferences?.hoursPerDay || 8,
      workDays: user.preferences?.workDays || ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'],
      planningStyle: user.preferences?.planningStyle || 'balanced',
      startHour: 8,
      endHour: 19
    }
  };
};

/**
 * Calcule les statistiques du planning
 * @param {Array} tasks - Liste des tâches
 * @returns {Object} Statistiques du planning
 */
export const calculatePlanningStats = (tasks) => {
  const stats = {
    total: tasks.length,
    byStatus: {
      'à faire': 0,
      'en cours': 0,
      'terminé': 0,
      'bloqué': 0
    },
    byPriority: {
      'haute': 0,
      'moyenne': 0,
      'basse': 0
    },
    totalEstimatedHours: 0,
    scheduledHours: 0,
    overdueTasks: 0
  };

  const now = new Date();

  tasks.forEach(task => {
    // Par statut
    if (stats.byStatus[task.status] !== undefined) {
      stats.byStatus[task.status]++;
    }

    // Par priorité
    if (stats.byPriority[task.priority] !== undefined) {
      stats.byPriority[task.priority]++;
    }

    // Heures estimées
    stats.totalEstimatedHours += task.estimatedHours || 0;

    // Heures planifiées
    if (task.scheduledStart) {
      stats.scheduledHours += task.estimatedHours || 0;
    }

    // Tâches en retard
    if (task.dueDate && new Date(task.dueDate) < now && task.status !== 'terminé') {
      stats.overdueTasks++;
    }
  });

  return stats;
};

/**
 * Vérifie la cohérence du planning
 * @param {Array} tasks - Liste des tâches
 * @param {Object} preferences - Préférences de l'utilisateur
 * @returns {Array} Liste des alertes/problèmes détectés
 */
export const checkPlanningConsistency = (tasks, preferences) => {
  const alerts = [];
  const { hoursPerDay, workDays } = preferences;

  // Grouper les tâches planifiées par jour
  const tasksByDay = {};
  tasks.forEach(task => {
    if (task.scheduledStart) {
      const day = task.scheduledStart.toISOString().split('T')[0];
      if (!tasksByDay[day]) {
        tasksByDay[day] = { totalHours: 0, tasks: [] };
      }
      tasksByDay[day].totalHours += task.estimatedHours || 0;
      tasksByDay[day].tasks.push(task);
    }
  });

  // Vérifier la surcharge quotidienne
  Object.entries(tasksByDay).forEach(([day, data]) => {
    if (data.totalHours > hoursPerDay) {
      alerts.push({
        type: 'surcharge',
        severity: 'warning',
        day,
        message: `Surcharge détectée le ${day}: ${data.totalHours}h planifiées pour ${hoursPerDay}h disponibles`
      });
    }
  });

  // Vérifier les tâches planifiées hors jours de travail
  const dayNameMap = {
    0: 'dimanche',
    1: 'lundi',
    2: 'mardi',
    3: 'mercredi',
    4: 'jeudi',
    5: 'vendredi',
    6: 'samedi'
  };

  tasks.forEach(task => {
    if (task.scheduledStart) {
      const dayOfWeek = new Date(task.scheduledStart).getDay();
      const dayName = dayNameMap[dayOfWeek];
      if (!workDays.includes(dayName)) {
        alerts.push({
          type: 'hors_jours_travail',
          severity: 'info',
          taskId: task._id.toString(),
          message: `Tâche "${task.title}" planifiée un ${dayName} (jour non travaillé)`
        });
      }
    }
  });

  // Vérifier les dépendances circulaires
  const circularDeps = detectCircularDependencies(tasks);
  if (circularDeps.length > 0) {
    alerts.push({
      type: 'dependances_circulaires',
      severity: 'error',
      message: 'Dépendances circulaires détectées',
      details: circularDeps
    });
  }

  return alerts;
};

/**
 * Détecte les dépendances circulaires entre les tâches
 * @param {Array} tasks - Liste des tâches
 * @returns {Array} Liste des cycles détectés
 */
const detectCircularDependencies = (tasks) => {
  const cycles = [];
  const taskMap = new Map();

  // Créer une map des tâches par ID
  tasks.forEach(task => {
    taskMap.set(task._id.toString(), task);
  });

  // DFS pour détecter les cycles
  const visited = new Set();
  const recursionStack = new Set();

  const dfs = (taskId, path) => {
    if (recursionStack.has(taskId)) {
      // Cycle détecté
      const cycleStart = path.indexOf(taskId);
      cycles.push(path.slice(cycleStart));
      return;
    }

    if (visited.has(taskId)) {
      return;
    }

    visited.add(taskId);
    recursionStack.add(taskId);

    const task = taskMap.get(taskId);
    if (task && task.dependencies) {
      task.dependencies.forEach(depId => {
        const depIdStr = depId.toString();
        if (taskMap.has(depIdStr)) {
          dfs(depIdStr, [...path, taskId]);
        }
      });
    }

    recursionStack.delete(taskId);
  };

  // Exécuter DFS pour chaque tâche
  tasks.forEach(task => {
    if (!visited.has(task._id.toString())) {
      dfs(task._id.toString(), []);
    }
  });

  return cycles;
};

/**
 * Récupère les tâches planifiées pour une semaine donnée
 * @param {Array} tasks - Liste des tâches
 * @param {Date} startOfWeek - Début de la semaine
 * @returns {Object} Tâches groupées par jour
 */
export const getWeekSchedule = (tasks, startOfWeek) => {
  const schedule = {};
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(endOfWeek.getDate() + 7);

  // Initialiser les jours de la semaine
  for (let i = 0; i < 7; i++) {
    const day = new Date(startOfWeek);
    day.setDate(day.getDate() + i);
    const dayKey = day.toISOString().split('T')[0];
    schedule[dayKey] = [];
  }

  // Placer les tâches planifiées
  tasks.forEach(task => {
    if (task.scheduledStart) {
      const taskDate = new Date(task.scheduledStart);
      if (taskDate >= startOfWeek && taskDate < endOfWeek) {
        const dayKey = taskDate.toISOString().split('T')[0];
        if (schedule[dayKey]) {
          schedule[dayKey].push({
            id: task._id.toString(),
            title: task.title,
            priority: task.priority,
            status: task.status,
            startTime: taskDate.toISOString(),
            duration: task.estimatedHours
          });
        }
      }
    }
  });

  // Trier les tâches par heure de début
  Object.keys(schedule).forEach(day => {
    schedule[day].sort((a, b) => new Date(a.startTime) - new Date(b.startTime));
  });

  return schedule;
};

export default {
  buildPlanningState,
  calculatePlanningStats,
  checkPlanningConsistency,
  getWeekSchedule
};
