/**
 * Configuration Axios
 * Instance configurée avec intercepteurs pour la gestion des tokens et erreurs
 */

import axios from 'axios';
import toast from 'react-hot-toast';

// URL de base de l'API
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Création de l'instance Axios
const api = axios.create({
  baseURL: API_URL,
  timeout: 30000, // 30 secondes (pour les appels à Claude qui peuvent être lents)
  headers: {
    'Content-Type': 'application/json',
  },
});

// ==============================================
// INTERCEPTEUR DE REQUÊTE
// ==============================================

api.interceptors.request.use(
  (config) => {
    // Récupérer le token depuis le localStorage
    const token = localStorage.getItem('taskmind_token');

    // Ajouter le token à l'en-tête Authorization si présent
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ==============================================
// INTERCEPTEUR DE RÉPONSE
// ==============================================

api.interceptors.response.use(
  (response) => {
    // Retourner directement les données de la réponse
    return response;
  },
  (error) => {
    // Gérer les erreurs de réponse
    const { response, code } = error;

    // Erreur de timeout
    if (code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      toast.error('Le serveur met trop de temps à répondre');
      return Promise.reject(error);
    }

    // Erreur réseau (pas de réponse du serveur)
    if (!response) {
      toast.error('Impossible de contacter le serveur');
      return Promise.reject(error);
    }

    const { status, data } = response;

    // 401 - Non authentifié
    if (status === 401) {
      // Supprimer le token invalide
      localStorage.removeItem('taskmind_token');
      localStorage.removeItem('taskmind_user');

      // Rediriger vers la page d'authentification
      // On utilise window.location pour forcer un rechargement complet
      if (window.location.pathname !== '/auth') {
        toast.error('Session expirée, veuillez vous reconnecter');
        window.location.href = '/auth';
      }

      return Promise.reject(error);
    }

    // 403 - Non autorisé
    if (status === 403) {
      toast.error(data?.message || 'Accès non autorisé');
      return Promise.reject(error);
    }

    // 429 - Rate limit
    if (status === 429) {
      toast.error(data?.message || 'Trop de requêtes, veuillez patienter');
      return Promise.reject(error);
    }

    // 500 - Erreur serveur
    if (status >= 500) {
      toast.error('Erreur serveur, veuillez réessayer');
      return Promise.reject(error);
    }

    // Autres erreurs (400, 404, etc.) - laisser le composant gérer
    return Promise.reject(error);
  }
);

export default api;
