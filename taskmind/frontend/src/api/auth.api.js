/**
 * API d'authentification
 * Gère les appels vers /api/auth
 */

import api from './axios.config';

/**
 * Inscription d'un nouvel utilisateur
 * @param {Object} userData - Données d'inscription
 * @param {string} userData.firstName - Prénom
 * @param {string} userData.lastName - Nom
 * @param {string} userData.email - Email
 * @param {string} userData.password - Mot de passe
 * @param {string} userData.profile - Profil (student, developer, pm, manager)
 * @returns {Promise<{user: Object, token: string}>}
 */
export const register = async (userData) => {
  const response = await api.post('/auth/register', userData);
  return response.data.data;
};

/**
 * Connexion d'un utilisateur
 * @param {Object} credentials - Identifiants
 * @param {string} credentials.email - Email
 * @param {string} credentials.password - Mot de passe
 * @returns {Promise<{user: Object, token: string}>}
 */
export const login = async (credentials) => {
  const response = await api.post('/auth/login', credentials);
  return response.data.data;
};

/**
 * Déconnexion de l'utilisateur
 * @returns {Promise<void>}
 */
export const logout = async () => {
  await api.post('/auth/logout');
};

/**
 * Récupère le profil de l'utilisateur connecté
 * @returns {Promise<{user: Object}>}
 */
export const getMe = async () => {
  const response = await api.get('/auth/me');
  return response.data.data;
};

export default {
  register,
  login,
  logout,
  getMe,
};
