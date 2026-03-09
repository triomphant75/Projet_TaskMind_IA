/**
 * Routes d'authentification
 * /api/auth
 */

import { Router } from 'express';
import { register, login, logout, getMe } from '../controllers/auth.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { registerValidation, loginValidation } from '../middleware/validate.middleware.js';
import { loginLimiter, registerLimiter } from '../middleware/rateLimit.middleware.js';

const router = Router();

// ==============================================
// ROUTES PUBLIQUES
// ==============================================

/**
 * POST /api/auth/register
 * Inscription d'un nouvel utilisateur
 */
router.post('/register', registerLimiter, registerValidation, register);

/**
 * POST /api/auth/login
 * Connexion d'un utilisateur
 */
router.post('/login', loginLimiter, loginValidation, login);

// ==============================================
// ROUTES PROTÉGÉES
// ==============================================

/**
 * POST /api/auth/logout
 * Déconnexion de l'utilisateur
 */
router.post('/logout', authenticate, logout);

/**
 * GET /api/auth/me
 * Récupère le profil de l'utilisateur connecté
 */
router.get('/me', authenticate, getMe);

export default router;
