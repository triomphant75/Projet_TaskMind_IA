/**
 * Routes Utilisateur
 * /api/user
 */

import { Router } from 'express';
import {
  updateProfile,
  updatePassword,
  deleteAccount,
  getPreferences
} from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import {
  updateProfileValidation,
  updatePasswordValidation,
  deleteAccountValidation
} from '../middleware/validate.middleware.js';
import { sensitiveOperationLimiter } from '../middleware/rateLimit.middleware.js';

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(authenticate);

// ==============================================
// ROUTES UTILISATEUR
// ==============================================

/**
 * GET /api/user/preferences
 * Récupère les préférences de l'utilisateur
 */
router.get('/preferences', getPreferences);

/**
 * PUT /api/user/profile
 * Met à jour les informations du profil
 */
router.put('/profile', updateProfileValidation, updateProfile);

/**
 * PUT /api/user/password
 * Change le mot de passe
 */
router.put('/password', sensitiveOperationLimiter, updatePasswordValidation, updatePassword);

/**
 * DELETE /api/user
 * Supprime le compte et toutes les données associées
 */
router.delete('/', sensitiveOperationLimiter, deleteAccountValidation, deleteAccount);

export default router;
