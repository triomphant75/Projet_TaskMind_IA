/**
 * Contrôleur Utilisateur
 * Gère la mise à jour du profil, du mot de passe et la suppression du compte
 */

import User from '../models/User.js';
import Task from '../models/Task.js';
import Conversation from '../models/Conversation.js';
import { successResponse, errorResponse, ErrorCodes } from '../utils/response.utils.js';

// ==============================================
// METTRE À JOUR LE PROFIL
// ==============================================

/**
 * PUT /api/user/profile
 * Met à jour les informations du profil utilisateur
 */
export const updateProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const { firstName, lastName, email, profile, preferences } = req.body;

    // Récupérer l'utilisateur
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json(
        errorResponse(ErrorCodes.AUTH_USER_NOT_FOUND, 'Utilisateur non trouvé')
      );
    }

    // Vérifier si le nouvel email est déjà utilisé (si changement d'email)
    if (email && email !== user.email) {
      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(400).json(
          errorResponse(ErrorCodes.AUTH_EMAIL_EXISTS, 'Cet email est déjà utilisé')
        );
      }
      user.email = email;
    }

    // Mettre à jour les champs simples
    if (firstName) user.firstName = firstName;
    if (lastName) user.lastName = lastName;
    if (profile) user.profile = profile;

    // Mettre à jour les préférences
    if (preferences) {
      if (preferences.hoursPerDay !== undefined) {
        user.preferences.hoursPerDay = preferences.hoursPerDay;
      }
      if (preferences.workDays !== undefined) {
        user.preferences.workDays = preferences.workDays;
      }
      if (preferences.planningStyle !== undefined) {
        user.preferences.planningStyle = preferences.planningStyle;
      }
    }

    // Sauvegarder
    await user.save();

    res.json(
      successResponse({ user }, 'Profil mis à jour')
    );

  } catch (error) {
    console.error('Erreur updateProfile:', error);
    res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors de la mise à jour du profil')
    );
  }
};

// ==============================================
// CHANGER LE MOT DE PASSE
// ==============================================

/**
 * PUT /api/user/password
 * Change le mot de passe de l'utilisateur
 */
export const updatePassword = async (req, res) => {
  try {
    const userId = req.userId;
    const { currentPassword, newPassword } = req.body;

    // Récupérer l'utilisateur
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json(
        errorResponse(ErrorCodes.AUTH_USER_NOT_FOUND, 'Utilisateur non trouvé')
      );
    }

    // Vérifier le mot de passe actuel
    const isPasswordValid = await user.comparePassword(currentPassword);
    if (!isPasswordValid) {
      return res.status(400).json(
        errorResponse(ErrorCodes.AUTH_PASSWORD_MISMATCH, 'Le mot de passe actuel est incorrect')
      );
    }

    // Hasher le nouveau mot de passe
    user.passwordHash = await User.hashPassword(newPassword);

    // Sauvegarder
    await user.save();

    res.json(
      successResponse(null, 'Mot de passe mis à jour')
    );

  } catch (error) {
    console.error('Erreur updatePassword:', error);
    res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors du changement de mot de passe')
    );
  }
};

// ==============================================
// SUPPRIMER LE COMPTE
// ==============================================

/**
 * DELETE /api/user
 * Supprime le compte utilisateur et toutes ses données
 */
export const deleteAccount = async (req, res) => {
  try {
    const userId = req.userId;
    const { password } = req.body;

    // Récupérer l'utilisateur
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json(
        errorResponse(ErrorCodes.AUTH_USER_NOT_FOUND, 'Utilisateur non trouvé')
      );
    }

    // Vérifier le mot de passe
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).json(
        errorResponse(ErrorCodes.AUTH_PASSWORD_MISMATCH, 'Mot de passe incorrect')
      );
    }

    // Supprimer toutes les données de l'utilisateur en parallèle
    await Promise.all([
      Task.deleteAllByUser(userId),
      Conversation.deleteByUser(userId),
      User.deleteOne({ _id: userId })
    ]);

    res.json(
      successResponse(null, 'Compte supprimé avec succès')
    );

  } catch (error) {
    console.error('Erreur deleteAccount:', error);
    res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors de la suppression du compte')
    );
  }
};

// ==============================================
// RÉCUPÉRER LES PRÉFÉRENCES
// ==============================================

/**
 * GET /api/user/preferences
 * Récupère les préférences de l'utilisateur
 */
export const getPreferences = async (req, res) => {
  try {
    const user = req.user;

    res.json(
      successResponse({
        preferences: user.preferences,
        profile: user.profile
      }, 'Préférences récupérées')
    );

  } catch (error) {
    console.error('Erreur getPreferences:', error);
    res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors de la récupération des préférences')
    );
  }
};

export default {
  updateProfile,
  updatePassword,
  deleteAccount,
  getPreferences
};
