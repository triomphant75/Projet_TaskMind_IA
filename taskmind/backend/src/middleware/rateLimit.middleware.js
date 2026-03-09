/**
 * Middleware de limitation de débit (Rate Limiting)
 * Protège contre les attaques par force brute et les abus
 */

import rateLimit from 'express-rate-limit';
import { errorResponse, ErrorCodes } from '../utils/response.utils.js';

// ==============================================
// CONFIGURATION DES LIMITEURS
// ==============================================

/**
 * Limiteur pour les tentatives de connexion
 * 5 requêtes par IP toutes les 15 minutes
 */
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // 5 tentatives
  skipSuccessfulRequests: true, // Ne pas compter les connexions réussies
  standardHeaders: true, // Retourne les headers `RateLimit-*`
  legacyHeaders: false, // Désactive les headers `X-RateLimit-*`

  // Message d'erreur personnalisé
  handler: (req, res) => {
    res.status(429).json(
      errorResponse(
        ErrorCodes.RATE_LIMIT_EXCEEDED,
        'Trop de tentatives de connexion. Veuillez réessayer dans 15 minutes.'
      )
    );
  },

  // Utiliser l'IP du client (gérer les proxys)
  keyGenerator: (req) => {
    return req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;
  }
});

/**
 * Limiteur pour les inscriptions
 * 3 inscriptions par IP par heure
 */
export const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 heure
  max: 3, // 3 inscriptions
  standardHeaders: true,
  legacyHeaders: false,

  handler: (req, res) => {
    res.status(429).json(
      errorResponse(
        ErrorCodes.RATE_LIMIT_EXCEEDED,
        'Trop d\'inscriptions depuis cette adresse. Veuillez réessayer dans une heure.'
      )
    );
  },

  keyGenerator: (req) => {
    return req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;
  }
});

/**
 * Limiteur pour les messages au chat IA
 * 30 requêtes par utilisateur par heure
 */
export const chatLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 heure
  max: 30, // 30 messages
  standardHeaders: true,
  legacyHeaders: false,

  handler: (req, res) => {
    res.status(429).json(
      errorResponse(
        ErrorCodes.RATE_LIMIT_EXCEEDED,
        'Limite de messages atteinte. Veuillez réessayer dans une heure.'
      )
    );
  },

  // Utiliser l'ID utilisateur plutôt que l'IP
  keyGenerator: (req) => {
    return req.userId || req.ip;
  },

  // Ne s'applique qu'aux utilisateurs authentifiés
  skip: (req) => {
    return !req.userId;
  }
});

/**
 * Limiteur global pour l'API
 * 100 requêtes par IP par minute
 */
export const globalLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100, // 100 requêtes
  standardHeaders: true,
  legacyHeaders: false,

  handler: (req, res) => {
    res.status(429).json(
      errorResponse(
        ErrorCodes.RATE_LIMIT_EXCEEDED,
        'Trop de requêtes. Veuillez ralentir.'
      )
    );
  },

  keyGenerator: (req) => {
    return req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress;
  }
});

/**
 * Limiteur strict pour les opérations sensibles
 * 10 requêtes par utilisateur par heure (changement de mot de passe, suppression de compte)
 */
export const sensitiveOperationLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 heure
  max: 10, // 10 opérations
  standardHeaders: true,
  legacyHeaders: false,

  handler: (req, res) => {
    res.status(429).json(
      errorResponse(
        ErrorCodes.RATE_LIMIT_EXCEEDED,
        'Trop d\'opérations sensibles. Veuillez réessayer plus tard.'
      )
    );
  },

  keyGenerator: (req) => {
    return req.userId || req.ip;
  }
});

export default {
  loginLimiter,
  registerLimiter,
  chatLimiter,
  globalLimiter,
  sensitiveOperationLimiter
};
