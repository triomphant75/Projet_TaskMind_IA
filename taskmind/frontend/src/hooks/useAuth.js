/**
 * Hook personnalisé pour l'authentification
 * Wrapper autour de useAuthContext avec des utilitaires supplémentaires
 */

import { useAuthContext } from '../context/AuthContext';

/**
 * Hook pour accéder aux fonctionnalités d'authentification
 */
export const useAuth = () => {
  const context = useAuthContext();

  return {
    // État
    user: context.user,
    token: context.token,
    isLoading: context.isLoading,
    isAuthenticated: context.isAuthenticated,

    // Fonctions d'authentification
    login: context.login,
    register: context.register,
    logout: context.logout,

    // Fonctions de gestion du profil
    updateUser: context.updateUser,
    updateProfile: context.updateProfile,
    changePassword: context.changePassword,
    deleteAccount: context.deleteAccount,

    // Utilitaires
    userFullName: context.user ? `${context.user.firstName} ${context.user.lastName}` : '',
    userInitials: context.user
      ? `${context.user.firstName[0]}${context.user.lastName[0]}`.toUpperCase()
      : '',
  };
};

export default useAuth;
