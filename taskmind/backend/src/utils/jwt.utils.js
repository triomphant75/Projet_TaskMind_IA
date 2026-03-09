/**
 * Utilitaires JWT pour l'authentification
 * Génération et vérification des tokens
 */

import jwt from 'jsonwebtoken';

// ==============================================
// CONFIGURATION
// ==============================================

const JWT_SECRET = process.env.JWT_SECRET || 'default_secret_change_in_production';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// Vérification de la configuration en production
if (process.env.NODE_ENV === 'production' && JWT_SECRET === 'default_secret_change_in_production') {
  console.error('⚠️ ATTENTION: JWT_SECRET non défini en production!');
}

// ==============================================
// FONCTIONS
// ==============================================

/**
 * Génère un token JWT pour un utilisateur
 * @param {Object} payload - Données à inclure dans le token
 * @param {string} payload.userId - ID de l'utilisateur
 * @param {string} payload.email - Email de l'utilisateur (optionnel)
 * @returns {string} Token JWT signé
 */
export const generateToken = (payload) => {
  if (!payload.userId) {
    throw new Error('userId est requis pour générer un token');
  }

  return jwt.sign(
    {
      userId: payload.userId,
      email: payload.email || undefined
    },
    JWT_SECRET,
    {
      expiresIn: JWT_EXPIRES_IN,
      issuer: 'taskmind',
      subject: payload.userId.toString()
    }
  );
};

/**
 * Vérifie et décode un token JWT
 * @param {string} token - Token JWT à vérifier
 * @returns {Object} Payload décodé
 * @throws {Error} Si le token est invalide ou expiré
 */
export const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET, {
      issuer: 'taskmind'
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      const customError = new Error('Token expiré');
      customError.code = 'TOKEN_EXPIRED';
      throw customError;
    }
    if (error.name === 'JsonWebTokenError') {
      const customError = new Error('Token invalide');
      customError.code = 'TOKEN_INVALID';
      throw customError;
    }
    throw error;
  }
};

/**
 * Décode un token sans le vérifier (pour inspection)
 * @param {string} token - Token JWT à décoder
 * @returns {Object|null} Payload décodé ou null si invalide
 */
export const decodeToken = (token) => {
  try {
    return jwt.decode(token);
  } catch (error) {
    return null;
  }
};

/**
 * Extrait le token du header Authorization
 * @param {string} authHeader - Header Authorization (format: "Bearer <token>")
 * @returns {string|null} Token extrait ou null
 */
export const extractTokenFromHeader = (authHeader) => {
  if (!authHeader) return null;

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return null;
  }

  return parts[1];
};

/**
 * Vérifie si un token est sur le point d'expirer
 * @param {string} token - Token JWT à vérifier
 * @param {number} thresholdMinutes - Seuil en minutes (défaut: 60)
 * @returns {boolean} true si le token expire bientôt
 */
export const isTokenExpiringSoon = (token, thresholdMinutes = 60) => {
  try {
    const decoded = jwt.decode(token);
    if (!decoded || !decoded.exp) return true;

    const expirationTime = decoded.exp * 1000; // Convertir en millisecondes
    const now = Date.now();
    const thresholdMs = thresholdMinutes * 60 * 1000;

    return (expirationTime - now) < thresholdMs;
  } catch (error) {
    return true;
  }
};

export default {
  generateToken,
  verifyToken,
  decodeToken,
  extractTokenFromHeader,
  isTokenExpiringSoon
};
