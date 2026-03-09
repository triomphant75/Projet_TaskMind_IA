/**
 * Routes du Chat
 * /api/chat
 */

import { Router } from 'express';
import { sendChatMessage, getChatHistory, clearChatHistory } from '../controllers/chat.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { sendMessageValidation } from '../middleware/validate.middleware.js';
import { chatLimiter } from '../middleware/rateLimit.middleware.js';

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(authenticate);

// ==============================================
// ROUTES CHAT
// ==============================================

/**
 * POST /api/chat/message
 * Envoie un message à l'IA et récupère la réponse
 */
router.post('/message', chatLimiter, sendMessageValidation, sendChatMessage);

/**
 * GET /api/chat/history
 * Récupère l'historique de la conversation
 */
router.get('/history', getChatHistory);

/**
 * DELETE /api/chat/history
 * Efface l'historique de la conversation
 */
router.delete('/history', clearChatHistory);

export default router;
