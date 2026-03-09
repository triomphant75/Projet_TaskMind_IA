/**
 * Utilitaires pour formater les réponses API
 * Assure un format cohérent pour toutes les réponses
 */

// ==============================================
// FONCTIONS DE RÉPONSE
// ==============================================

/**
 * Crée une réponse de succès
 * @param {*} data - Données à renvoyer
 * @param {string} message - Message de succès (optionnel)
 * @returns {Object} Objet de réponse formaté
 */
export const successResponse = (data = null, message = 'Opération réussie') => {
  return {
    success: true,
    message,
    data
  };
};

/**
 * Crée une réponse d'erreur
 * @param {string} errorCode - Code d'erreur standardisé
 * @param {string} message - Message d'erreur lisible
 * @param {Array} errors - Liste d'erreurs détaillées (optionnel)
 * @returns {Object} Objet de réponse formaté
 */
export const errorResponse = (errorCode, message, errors = null) => {
  const response = {
    success: false,
    error: errorCode,
    message
  };

  if (errors && Array.isArray(errors) && errors.length > 0) {
    response.errors = errors;
  }

  return response;
};

/**
 * Crée une réponse paginée
 * @param {Array} data - Données à renvoyer
 * @param {number} page - Page actuelle
 * @param {number} limit - Nombre d'éléments par page
 * @param {number} total - Nombre total d'éléments
 * @returns {Object} Objet de réponse paginée
 */
export const paginatedResponse = (data, page, limit, total) => {
  const totalPages = Math.ceil(total / limit);

  return {
    success: true,
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1
    }
  };
};

// ==============================================
// CODES D'ERREUR STANDARDISÉS
// ==============================================

export const ErrorCodes = {
  // Authentification
  AUTH_INVALID_CREDENTIALS: 'AUTH_INVALID_CREDENTIALS',
  AUTH_TOKEN_MISSING: 'AUTH_TOKEN_MISSING',
  AUTH_TOKEN_INVALID: 'AUTH_TOKEN_INVALID',
  AUTH_TOKEN_EXPIRED: 'AUTH_TOKEN_EXPIRED',
  AUTH_USER_NOT_FOUND: 'AUTH_USER_NOT_FOUND',
  AUTH_EMAIL_EXISTS: 'AUTH_EMAIL_EXISTS',
  AUTH_PASSWORD_MISMATCH: 'AUTH_PASSWORD_MISMATCH',

  // Tâches
  TASK_NOT_FOUND: 'TASK_NOT_FOUND',
  TASK_UNAUTHORIZED: 'TASK_UNAUTHORIZED',
  TASK_VALIDATION_ERROR: 'TASK_VALIDATION_ERROR',

  // Chat / Claude
  CLAUDE_API_ERROR: 'CLAUDE_API_ERROR',
  CLAUDE_RATE_LIMIT: 'CLAUDE_RATE_LIMIT',
  CLAUDE_NOT_CONFIGURED: 'CLAUDE_NOT_CONFIGURED',
  CLAUDE_PARSE_ERROR: 'CLAUDE_PARSE_ERROR',

  // Validation
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  INVALID_ID: 'INVALID_ID',

  // Général
  SERVER_ERROR: 'SERVER_ERROR',
  ROUTE_NOT_FOUND: 'ROUTE_NOT_FOUND',
  RATE_LIMIT_EXCEEDED: 'RATE_LIMIT_EXCEEDED',
  BAD_REQUEST: 'BAD_REQUEST'
};

// ==============================================
// MESSAGES D'ERREUR PAR CODE
// ==============================================

export const ErrorMessages = {
  [ErrorCodes.AUTH_INVALID_CREDENTIALS]: 'Email ou mot de passe incorrect',
  [ErrorCodes.AUTH_TOKEN_MISSING]: 'Token d\'authentification manquant',
  [ErrorCodes.AUTH_TOKEN_INVALID]: 'Token d\'authentification invalide',
  [ErrorCodes.AUTH_TOKEN_EXPIRED]: 'Token d\'authentification expiré',
  [ErrorCodes.AUTH_USER_NOT_FOUND]: 'Utilisateur non trouvé',
  [ErrorCodes.AUTH_EMAIL_EXISTS]: 'Cet email est déjà utilisé',
  [ErrorCodes.AUTH_PASSWORD_MISMATCH]: 'Le mot de passe actuel est incorrect',

  [ErrorCodes.TASK_NOT_FOUND]: 'Tâche non trouvée',
  [ErrorCodes.TASK_UNAUTHORIZED]: 'Vous n\'êtes pas autorisé à modifier cette tâche',
  [ErrorCodes.TASK_VALIDATION_ERROR]: 'Erreur de validation de la tâche',

  [ErrorCodes.CLAUDE_API_ERROR]: 'Erreur de communication avec l\'IA',
  [ErrorCodes.CLAUDE_RATE_LIMIT]: 'Trop de requêtes vers l\'IA, veuillez patienter',
  [ErrorCodes.CLAUDE_NOT_CONFIGURED]: 'L\'IA n\'est pas configurée correctement',
  [ErrorCodes.CLAUDE_PARSE_ERROR]: 'Erreur lors de l\'analyse de la réponse de l\'IA',

  [ErrorCodes.VALIDATION_ERROR]: 'Erreur de validation des données',
  [ErrorCodes.INVALID_ID]: 'Identifiant invalide',

  [ErrorCodes.SERVER_ERROR]: 'Erreur interne du serveur',
  [ErrorCodes.ROUTE_NOT_FOUND]: 'Route non trouvée',
  [ErrorCodes.RATE_LIMIT_EXCEEDED]: 'Trop de requêtes, veuillez réessayer plus tard',
  [ErrorCodes.BAD_REQUEST]: 'Requête invalide'
};

/**
 * Génère une réponse d'erreur à partir d'un code
 * @param {string} errorCode - Code d'erreur
 * @param {string} customMessage - Message personnalisé (optionnel)
 * @returns {Object} Objet de réponse d'erreur
 */
export const errorFromCode = (errorCode, customMessage = null) => {
  const message = customMessage || ErrorMessages[errorCode] || 'Erreur inconnue';
  return errorResponse(errorCode, message);
};

export default {
  successResponse,
  errorResponse,
  paginatedResponse,
  ErrorCodes,
  ErrorMessages,
  errorFromCode
};
