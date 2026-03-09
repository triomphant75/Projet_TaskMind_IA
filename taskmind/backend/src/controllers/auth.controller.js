/**
 * Contrôleur d'authentification
 * Gère l'inscription, la connexion et la gestion de session
 */

import User from '../models/User.js';
import { generateToken } from '../utils/jwt.utils.js';
import { successResponse, errorResponse, ErrorCodes } from '../utils/response.utils.js';

// ==============================================
// INSCRIPTION
// ==============================================

/**
 * POST /api/auth/register
 * Crée un nouveau compte utilisateur
 */
export const register = async (req, res) => {
  try {
    const { firstName, lastName, email, password, profile } = req.body;

    // Vérifier si l'email existe déjà
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(400).json(
        errorResponse(ErrorCodes.AUTH_EMAIL_EXISTS, 'Cet email est déjà utilisé')
      );
    }

    // Hasher le mot de passe
    const passwordHash = await User.hashPassword(password);

    // Créer l'utilisateur
    const user = await User.create({
      firstName,
      lastName,
      email,
      passwordHash,
      profile: profile || 'student'
    });

    // Générer le token JWT
    const token = generateToken({ userId: user._id, email: user.email });

    // Répondre avec l'utilisateur et le token
    res.status(201).json(
      successResponse(
        { user, token },
        'Inscription réussie'
      )
    );

  } catch (error) {
    console.error('Erreur inscription:', error);
    res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors de l\'inscription')
    );
  }
};

// ==============================================
// CONNEXION
// ==============================================

/**
 * POST /api/auth/login
 * Authentifie un utilisateur et retourne un token JWT
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Rechercher l'utilisateur par email
    const user = await User.findByEmail(email);
    if (!user) {
      return res.status(401).json(
        errorResponse(ErrorCodes.AUTH_INVALID_CREDENTIALS, 'Email ou mot de passe incorrect')
      );
    }

    // Vérifier le mot de passe
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json(
        errorResponse(ErrorCodes.AUTH_INVALID_CREDENTIALS, 'Email ou mot de passe incorrect')
      );
    }

    // Générer le token JWT
    const token = generateToken({ userId: user._id, email: user.email });

    // Répondre avec l'utilisateur et le token
    res.json(
      successResponse(
        { user, token },
        'Connexion réussie'
      )
    );

  } catch (error) {
    console.error('Erreur connexion:', error);
    res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors de la connexion')
    );
  }
};

// ==============================================
// DÉCONNEXION
// ==============================================

/**
 * POST /api/auth/logout
 * Déconnecte l'utilisateur (côté client, invalider le token)
 * Note: Avec JWT, la déconnexion se fait principalement côté client
 * En supprimant le token du localStorage
 */
export const logout = async (req, res) => {
  try {
    // Avec JWT stateless, on ne peut pas vraiment invalider le token côté serveur
    // Sans implémenter une blacklist de tokens
    // Le client doit simplement supprimer le token

    res.json(
      successResponse(null, 'Déconnexion réussie')
    );

  } catch (error) {
    console.error('Erreur déconnexion:', error);
    res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors de la déconnexion')
    );
  }
};

// ==============================================
// PROFIL UTILISATEUR CONNECTÉ
// ==============================================

/**
 * GET /api/auth/me
 * Récupère le profil de l'utilisateur connecté
 * Nécessite un token JWT valide
 */
export const getMe = async (req, res) => {
  try {
    // L'utilisateur est déjà attaché par le middleware auth
    const user = req.user;

    if (!user) {
      return res.status(404).json(
        errorResponse(ErrorCodes.AUTH_USER_NOT_FOUND, 'Utilisateur non trouvé')
      );
    }

    res.json(
      successResponse({ user }, 'Profil récupéré')
    );

  } catch (error) {
    console.error('Erreur getMe:', error);
    res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors de la récupération du profil')
    );
  }
};

export default {
  register,
  login,
  logout,
  getMe
};
