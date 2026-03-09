/**
 * Middleware d'authentification JWT
 * Vérifie et décode le token pour protéger les routes
 */

import { verifyToken, extractTokenFromHeader } from '../utils/jwt.utils.js';
import { errorResponse, ErrorCodes } from '../utils/response.utils.js';
import User from '../models/User.js';

/**
 * Middleware de vérification d'authentification
 * Vérifie le token JWT dans le header Authorization ou dans les cookies
 * Attache req.userId et req.user à la requête
 */
export const authenticate = async (req, res, next) => {
  try {
    // 1. Extraire le token du header Authorization
    let token = extractTokenFromHeader(req.headers.authorization);

    // 2. Si pas de token dans le header, chercher dans les cookies
    if (!token && req.cookies && req.cookies.token) {
      token = req.cookies.token;
    }

    // 3. Si toujours pas de token, renvoyer une erreur 401
    if (!token) {
      return res.status(401).json(
        errorResponse(ErrorCodes.AUTH_TOKEN_MISSING, 'Authentification requise')
      );
    }

    // 4. Vérifier et décoder le token
    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (error) {
      if (error.code === 'TOKEN_EXPIRED') {
        return res.status(401).json(
          errorResponse(ErrorCodes.AUTH_TOKEN_EXPIRED, 'Votre session a expiré, veuillez vous reconnecter')
        );
      }
      return res.status(403).json(
        errorResponse(ErrorCodes.AUTH_TOKEN_INVALID, 'Token invalide')
      );
    }

    // 5. Vérifier que l'utilisateur existe toujours en base
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json(
        errorResponse(ErrorCodes.AUTH_USER_NOT_FOUND, 'Utilisateur non trouvé')
      );
    }

    // 6. Attacher les informations à la requête
    req.userId = decoded.userId;
    req.user = user;

    // 7. Passer au middleware suivant
    next();
  } catch (error) {
    console.error('Erreur middleware auth:', error.message);
    return res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors de l\'authentification')
    );
  }
};

/**
 * Middleware optionnel d'authentification
 * Attache les infos utilisateur si un token valide est présent, sinon continue
 * Utile pour les routes qui fonctionnent différemment selon que l'utilisateur est connecté ou non
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const token = extractTokenFromHeader(req.headers.authorization) ||
                  (req.cookies && req.cookies.token);

    if (!token) {
      return next();
    }

    try {
      const decoded = verifyToken(token);
      const user = await User.findById(decoded.userId);

      if (user) {
        req.userId = decoded.userId;
        req.user = user;
      }
    } catch (error) {
      // Ignorer les erreurs de token pour l'auth optionnelle
    }

    next();
  } catch (error) {
    next();
  }
};

export default { authenticate, optionalAuth };
