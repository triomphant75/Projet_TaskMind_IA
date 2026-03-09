/**
 * API Utilisateur
 * Gère les appels vers /api/user
 */

import api from './axios.config';

/**
 * Met à jour le profil de l'utilisateur
 * @param {Object} profileData - Données du profil
 * @returns {Promise<{user: Object}>}
 */
export const updateProfile = async (profileData) => {
  const response = await api.put('/user/profile', profileData);
  return response.data.data;
};

/**
 * Change le mot de passe de l'utilisateur
 * @param {string} currentPassword - Mot de passe actuel
 * @param {string} newPassword - Nouveau mot de passe
 * @returns {Promise<void>}
 */
export const updatePassword = async (currentPassword, newPassword) => {
  await api.put('/user/password', { currentPassword, newPassword });
};

/**
 * Supprime le compte de l'utilisateur
 * @param {string} password - Mot de passe pour confirmer
 * @returns {Promise<void>}
 */
export const deleteAccount = async (password) => {
  await api.delete('/user', { data: { password } });
};

/**
 * Récupère les préférences de l'utilisateur
 * @returns {Promise<{preferences: Object, profile: string}>}
 */
export const getPreferences = async () => {
  const response = await api.get('/user/preferences');
  return response.data.data;
};

export default {
  updateProfile,
  updatePassword,
  deleteAccount,
  getPreferences,
};
