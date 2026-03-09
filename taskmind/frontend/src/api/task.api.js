/**
 * API des tâches
 * Gère les appels vers /api/tasks
 */

import api from './axios.config';

/**
 * Récupère toutes les tâches de l'utilisateur
 * @param {Object} filters - Filtres optionnels
 * @param {string} filters.status - Filtrer par statut
 * @param {string} filters.priority - Filtrer par priorité
 * @param {string} filters.sort - Tri (ex: '-dueDate', 'priority')
 * @returns {Promise<{tasks: Array}>}
 */
export const getTasks = async (filters = {}) => {
  const params = new URLSearchParams();

  if (filters.status) params.append('status', filters.status);
  if (filters.priority) params.append('priority', filters.priority);
  if (filters.sort) params.append('sort', filters.sort);

  const queryString = params.toString();
  const url = queryString ? `/tasks?${queryString}` : '/tasks';

  const response = await api.get(url);
  return response.data.data;
};

/**
 * Récupère une tâche par son ID
 * @param {string} taskId - ID de la tâche
 * @returns {Promise<{task: Object}>}
 */
export const getTask = async (taskId) => {
  const response = await api.get(`/tasks/${taskId}`);
  return response.data.data;
};

/**
 * Crée une nouvelle tâche
 * @param {Object} taskData - Données de la tâche
 * @returns {Promise<{task: Object}>}
 */
export const createTask = async (taskData) => {
  const response = await api.post('/tasks', taskData);
  return response.data.data;
};

/**
 * Met à jour une tâche
 * @param {string} taskId - ID de la tâche
 * @param {Object} taskData - Données à mettre à jour
 * @returns {Promise<{task: Object}>}
 */
export const updateTask = async (taskId, taskData) => {
  const response = await api.put(`/tasks/${taskId}`, taskData);
  return response.data.data;
};

/**
 * Met à jour uniquement le statut d'une tâche
 * @param {string} taskId - ID de la tâche
 * @param {string} status - Nouveau statut
 * @returns {Promise<{task: Object}>}
 */
export const updateTaskStatus = async (taskId, status) => {
  const response = await api.patch(`/tasks/${taskId}/status`, { status });
  return response.data.data;
};

/**
 * Supprime une tâche
 * @param {string} taskId - ID de la tâche
 * @returns {Promise<void>}
 */
export const deleteTask = async (taskId) => {
  await api.delete(`/tasks/${taskId}`);
};

/**
 * Supprime toutes les tâches de l'utilisateur
 * @returns {Promise<{deletedCount: number}>}
 */
export const deleteAllTasks = async () => {
  const response = await api.delete('/tasks');
  return response.data.data;
};

/**
 * Récupère les statistiques des tâches
 * @returns {Promise<Object>}
 */
export const getTaskStats = async () => {
  const response = await api.get('/tasks/stats');
  return response.data.data;
};

export default {
  getTasks,
  getTask,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  deleteAllTasks,
  getTaskStats,
};
