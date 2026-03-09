/**
 * Contexte d'authentification
 * Gère l'état de l'utilisateur connecté et les fonctions d'auth
 */

import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import * as authApi from '../api/auth.api';
import * as userApi from '../api/user.api';
import toast from 'react-hot-toast';

// Clés de stockage localStorage
const TOKEN_KEY = 'taskmind_token';
const USER_KEY = 'taskmind_user';

// Création du contexte
const AuthContext = createContext(null);

/**
 * Provider du contexte d'authentification
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // ==============================================
  // INITIALISATION
  // ==============================================

  /**
   * Vérifie la validité du token au chargement
   */
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem(TOKEN_KEY);
      const storedUser = localStorage.getItem(USER_KEY);

      if (storedToken && storedUser) {
        try {
          // Vérifier que le token est toujours valide
          const { user: freshUser } = await authApi.getMe();
          setToken(storedToken);
          setUser(freshUser);
        } catch (error) {
          // Token invalide, nettoyer le stockage
          localStorage.removeItem(TOKEN_KEY);
          localStorage.removeItem(USER_KEY);
        }
      }

      setIsLoading(false);
    };

    initAuth();
  }, []);

  // ==============================================
  // FONCTIONS D'AUTHENTIFICATION
  // ==============================================

  /**
   * Inscription d'un nouvel utilisateur
   */
  const register = useCallback(async (userData) => {
    try {
      const { user: newUser, token: newToken } = await authApi.register(userData);

      // Stocker les données
      localStorage.setItem(TOKEN_KEY, newToken);
      localStorage.setItem(USER_KEY, JSON.stringify(newUser));

      setToken(newToken);
      setUser(newUser);

      toast.success('Inscription réussie !');
      navigate('/');

      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors de l\'inscription';
      toast.error(message);
      return { success: false, error: message };
    }
  }, [navigate]);

  /**
   * Connexion d'un utilisateur
   */
  const login = useCallback(async (credentials) => {
    try {
      const { user: loggedUser, token: newToken } = await authApi.login(credentials);

      // Stocker les données
      localStorage.setItem(TOKEN_KEY, newToken);
      localStorage.setItem(USER_KEY, JSON.stringify(loggedUser));

      setToken(newToken);
      setUser(loggedUser);

      toast.success(`Bienvenue ${loggedUser.firstName} !`);
      navigate('/');

      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Email ou mot de passe incorrect';
      toast.error(message);
      return { success: false, error: message };
    }
  }, [navigate]);

  /**
   * Déconnexion de l'utilisateur
   */
  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch (error) {
      // Ignorer les erreurs de logout
    } finally {
      // Nettoyer le stockage local
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);

      setToken(null);
      setUser(null);

      toast.success('Déconnexion réussie');
      navigate('/auth');
    }
  }, [navigate]);

  /**
   * Met à jour les données utilisateur locales
   */
  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem(USER_KEY, JSON.stringify(updatedUser));
  }, []);

  /**
   * Met à jour le profil utilisateur via l'API
   */
  const updateProfile = useCallback(async (profileData) => {
    try {
      const { user: updatedUser } = await userApi.updateProfile(profileData);
      updateUser(updatedUser);
      toast.success('Profil mis à jour');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors de la mise à jour';
      toast.error(message);
      return { success: false, error: message };
    }
  }, [updateUser]);

  /**
   * Change le mot de passe
   */
  const changePassword = useCallback(async (currentPassword, newPassword) => {
    try {
      await userApi.updatePassword(currentPassword, newPassword);
      toast.success('Mot de passe mis à jour');
      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors du changement de mot de passe';
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  /**
   * Supprime le compte utilisateur
   */
  const deleteAccount = useCallback(async (password) => {
    try {
      await userApi.deleteAccount(password);

      // Nettoyer le stockage
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);

      setToken(null);
      setUser(null);

      toast.success('Compte supprimé');
      navigate('/auth');

      return { success: true };
    } catch (error) {
      const message = error.response?.data?.message || 'Erreur lors de la suppression';
      toast.error(message);
      return { success: false, error: message };
    }
  }, [navigate]);

  // ==============================================
  // VALEUR DU CONTEXTE
  // ==============================================

  const value = {
    user,
    token,
    isLoading,
    isAuthenticated: !!user && !!token,
    register,
    login,
    logout,
    updateUser,
    updateProfile,
    changePassword,
    deleteAccount,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

/**
 * Hook personnalisé pour utiliser le contexte d'authentification
 */
export const useAuthContext = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext doit être utilisé dans un AuthProvider');
  }
  return context;
};

export default AuthContext;
