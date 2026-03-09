/**
 * API du Chat
 * Gère les appels vers /api/chat
 */

import api from './axios.config';

/**
 * Envoie un message à l'IA TaskMind
 * @param {string} message - Message de l'utilisateur
 * @returns {Promise<{text: string, tasksUpdated: boolean}>}
 */
export const sendMessage = async (message) => {
  const response = await api.post('/chat/message', { message });
  return response.data.data;
};

/**
 * Récupère l'historique de la conversation
 * @returns {Promise<{messages: Array}>}
 */
export const getHistory = async () => {
  const response = await api.get('/chat/history');
  return response.data.data;
};

/**
 * Efface l'historique de la conversation
 * @returns {Promise<void>}
 */
export const clearHistory = async () => {
  await api.delete('/chat/history');
};

export default {
  sendMessage,
  getHistory,
  clearHistory,
};
