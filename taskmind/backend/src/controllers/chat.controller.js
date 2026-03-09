/**
 * Contrôleur du Chat
 * Gère les interactions avec l'IA TaskMind via le service Claude
 */

import { sendMessage, getConversationHistory, clearConversationHistory } from '../services/claude.service.js';
import { successResponse, errorResponse, ErrorCodes } from '../utils/response.utils.js';

// ==============================================
// ENVOYER UN MESSAGE
// ==============================================

/**
 * POST /api/chat/message
 * Envoie un message à l'IA et récupère la réponse
 */
export const sendChatMessage = async (req, res) => {
  try {
    const userId = req.userId;
    const { message } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json(
        errorResponse(ErrorCodes.VALIDATION_ERROR, 'Le message ne peut pas être vide')
      );
    }

    // Appeler le service Claude
    const result = await sendMessage(userId, message.trim());

    // Retourner la réponse
    res.json(
      successResponse({
        text: result.text,
        tasksUpdated: result.tasksUpdated
      }, 'Message envoyé')
    );

  } catch (error) {
    console.error('Erreur sendChatMessage:', error);

    // Vérifier si c'est une erreur de l'API Claude
    if (error.status === 429) {
      return res.status(429).json(
        errorResponse(ErrorCodes.CLAUDE_RATE_LIMIT, 'Trop de requêtes vers l\'IA, veuillez patienter')
      );
    }

    if (error.status === 401 || error.status === 403) {
      return res.status(500).json(
        errorResponse(ErrorCodes.CLAUDE_NOT_CONFIGURED, 'L\'IA n\'est pas configurée correctement')
      );
    }

    res.status(500).json(
      errorResponse(ErrorCodes.CLAUDE_API_ERROR, 'Erreur lors de la communication avec l\'IA')
    );
  }
};

// ==============================================
// RÉCUPÉRER L'HISTORIQUE
// ==============================================

/**
 * GET /api/chat/history
 * Récupère l'historique de la conversation
 */
export const getChatHistory = async (req, res) => {
  try {
    const userId = req.userId;

    const messages = await getConversationHistory(userId);

    res.json(
      successResponse({ messages }, 'Historique récupéré')
    );

  } catch (error) {
    console.error('Erreur getChatHistory:', error);
    res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors de la récupération de l\'historique')
    );
  }
};

// ==============================================
// EFFACER L'HISTORIQUE
// ==============================================

/**
 * DELETE /api/chat/history
 * Efface l'historique de la conversation
 */
export const clearChatHistory = async (req, res) => {
  try {
    const userId = req.userId;

    await clearConversationHistory(userId);

    res.json(
      successResponse(null, 'Historique effacé')
    );

  } catch (error) {
    console.error('Erreur clearChatHistory:', error);
    res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors de l\'effacement de l\'historique')
    );
  }
};

export default {
  sendChatMessage,
  getChatHistory,
  clearChatHistory
};
