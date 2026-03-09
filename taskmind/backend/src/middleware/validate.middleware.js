/**
 * Middleware de validation des entrées
 * Utilise express-validator pour valider et sanitiser les données
 */

import { body, param, query, validationResult } from 'express-validator';
import { errorResponse, ErrorCodes } from '../utils/response.utils.js';
import mongoose from 'mongoose';

// ==============================================
// MIDDLEWARE DE TRAITEMENT DES ERREURS DE VALIDATION
// ==============================================

/**
 * Vérifie les résultats de validation et renvoie les erreurs si présentes
 */
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(err => ({
      field: err.path,
      message: err.msg
    }));

    return res.status(400).json(
      errorResponse(
        ErrorCodes.VALIDATION_ERROR,
        'Erreur de validation des données',
        formattedErrors
      )
    );
  }

  next();
};

// ==============================================
// VALIDATEURS RÉUTILISABLES
// ==============================================

/**
 * Valide un ObjectId MongoDB
 */
export const validateObjectId = (paramName) => {
  return param(paramName)
    .custom((value) => {
      if (!mongoose.Types.ObjectId.isValid(value)) {
        throw new Error('Identifiant invalide');
      }
      return true;
    });
};

// ==============================================
// RÈGLES DE VALIDATION - AUTHENTIFICATION
// ==============================================

export const registerValidation = [
  body('firstName')
    .trim()
    .notEmpty().withMessage('Le prénom est obligatoire')
    .isLength({ max: 50 }).withMessage('Le prénom ne peut pas dépasser 50 caractères')
    .escape(),

  body('lastName')
    .trim()
    .notEmpty().withMessage('Le nom est obligatoire')
    .isLength({ max: 50 }).withMessage('Le nom ne peut pas dépasser 50 caractères')
    .escape(),

  body('email')
    .trim()
    .notEmpty().withMessage('L\'email est obligatoire')
    .isEmail().withMessage('Format d\'email invalide')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Le mot de passe est obligatoire')
    .isLength({ min: 8 }).withMessage('Le mot de passe doit contenir au moins 8 caractères')
    .matches(/[a-z]/).withMessage('Le mot de passe doit contenir au moins une minuscule')
    .matches(/[A-Z]/).withMessage('Le mot de passe doit contenir au moins une majuscule')
    .matches(/[0-9]/).withMessage('Le mot de passe doit contenir au moins un chiffre'),

  body('profile')
    .optional()
    .isIn(['student', 'developer', 'pm', 'manager'])
    .withMessage('Le profil doit être: student, developer, pm ou manager'),

  handleValidationErrors
];

export const loginValidation = [
  body('email')
    .trim()
    .notEmpty().withMessage('L\'email est obligatoire')
    .isEmail().withMessage('Format d\'email invalide')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Le mot de passe est obligatoire'),

  handleValidationErrors
];

// ==============================================
// RÈGLES DE VALIDATION - TÂCHES
// ==============================================

export const createTaskValidation = [
  body('title')
    .trim()
    .notEmpty().withMessage('Le titre est obligatoire')
    .isLength({ max: 200 }).withMessage('Le titre ne peut pas dépasser 200 caractères'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('La description ne peut pas dépasser 1000 caractères'),

  body('priority')
    .optional()
    .isIn(['haute', 'moyenne', 'basse'])
    .withMessage('La priorité doit être: haute, moyenne ou basse'),

  body('status')
    .optional()
    .isIn(['à faire', 'en cours', 'terminé', 'bloqué'])
    .withMessage('Le statut doit être: à faire, en cours, terminé ou bloqué'),

  body('dueDate')
    .optional()
    .isISO8601().withMessage('Format de date invalide (utilisez ISO 8601)')
    .toDate(),

  body('estimatedHours')
    .optional()
    .isFloat({ min: 0.5, max: 100 }).withMessage('La durée doit être entre 0.5 et 100 heures'),

  body('tags')
    .optional()
    .isArray().withMessage('Les tags doivent être un tableau'),

  body('tags.*')
    .optional()
    .trim()
    .isLength({ max: 30 }).withMessage('Un tag ne peut pas dépasser 30 caractères'),

  handleValidationErrors
];

export const updateTaskValidation = [
  validateObjectId('id'),

  body('title')
    .optional()
    .trim()
    .notEmpty().withMessage('Le titre ne peut pas être vide')
    .isLength({ max: 200 }).withMessage('Le titre ne peut pas dépasser 200 caractères'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('La description ne peut pas dépasser 1000 caractères'),

  body('priority')
    .optional()
    .isIn(['haute', 'moyenne', 'basse'])
    .withMessage('La priorité doit être: haute, moyenne ou basse'),

  body('status')
    .optional()
    .isIn(['à faire', 'en cours', 'terminé', 'bloqué'])
    .withMessage('Le statut doit être: à faire, en cours, terminé ou bloqué'),

  body('dueDate')
    .optional({ nullable: true })
    .custom((value) => {
      if (value === null) return true;
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        throw new Error('Format de date invalide');
      }
      return true;
    }),

  body('estimatedHours')
    .optional()
    .isFloat({ min: 0.5, max: 100 }).withMessage('La durée doit être entre 0.5 et 100 heures'),

  body('scheduledStart')
    .optional({ nullable: true })
    .custom((value) => {
      if (value === null) return true;
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        throw new Error('Format de date/heure invalide');
      }
      return true;
    }),

  handleValidationErrors
];

export const updateStatusValidation = [
  validateObjectId('id'),

  body('status')
    .notEmpty().withMessage('Le statut est obligatoire')
    .isIn(['à faire', 'en cours', 'terminé', 'bloqué'])
    .withMessage('Le statut doit être: à faire, en cours, terminé ou bloqué'),

  handleValidationErrors
];

export const taskIdValidation = [
  validateObjectId('id'),
  handleValidationErrors
];

// ==============================================
// RÈGLES DE VALIDATION - CHAT
// ==============================================

export const sendMessageValidation = [
  body('message')
    .trim()
    .notEmpty().withMessage('Le message est obligatoire')
    .isLength({ max: 5000 }).withMessage('Le message ne peut pas dépasser 5000 caractères'),

  handleValidationErrors
];

// ==============================================
// RÈGLES DE VALIDATION - UTILISATEUR
// ==============================================

export const updateProfileValidation = [
  body('firstName')
    .optional()
    .trim()
    .notEmpty().withMessage('Le prénom ne peut pas être vide')
    .isLength({ max: 50 }).withMessage('Le prénom ne peut pas dépasser 50 caractères')
    .escape(),

  body('lastName')
    .optional()
    .trim()
    .notEmpty().withMessage('Le nom ne peut pas être vide')
    .isLength({ max: 50 }).withMessage('Le nom ne peut pas dépasser 50 caractères')
    .escape(),

  body('email')
    .optional()
    .trim()
    .isEmail().withMessage('Format d\'email invalide')
    .normalizeEmail(),

  body('profile')
    .optional()
    .isIn(['student', 'developer', 'pm', 'manager'])
    .withMessage('Le profil doit être: student, developer, pm ou manager'),

  body('preferences')
    .optional()
    .isObject().withMessage('Les préférences doivent être un objet'),

  body('preferences.hoursPerDay')
    .optional()
    .isInt({ min: 1, max: 16 }).withMessage('Les heures par jour doivent être entre 1 et 16'),

  body('preferences.workDays')
    .optional()
    .isArray().withMessage('Les jours de travail doivent être un tableau'),

  body('preferences.workDays.*')
    .optional()
    .isIn(['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'])
    .withMessage('Jour invalide'),

  body('preferences.planningStyle')
    .optional()
    .isIn(['intensive', 'balanced', 'flexible'])
    .withMessage('Le style doit être: intensive, balanced ou flexible'),

  handleValidationErrors
];

export const updatePasswordValidation = [
  body('currentPassword')
    .notEmpty().withMessage('Le mot de passe actuel est obligatoire'),

  body('newPassword')
    .notEmpty().withMessage('Le nouveau mot de passe est obligatoire')
    .isLength({ min: 8 }).withMessage('Le mot de passe doit contenir au moins 8 caractères')
    .matches(/[a-z]/).withMessage('Le mot de passe doit contenir au moins une minuscule')
    .matches(/[A-Z]/).withMessage('Le mot de passe doit contenir au moins une majuscule')
    .matches(/[0-9]/).withMessage('Le mot de passe doit contenir au moins un chiffre'),

  handleValidationErrors
];

export const deleteAccountValidation = [
  body('password')
    .notEmpty().withMessage('Le mot de passe est obligatoire pour supprimer le compte'),

  handleValidationErrors
];

// ==============================================
// RÈGLES DE VALIDATION - QUERY PARAMS
// ==============================================

export const taskQueryValidation = [
  query('status')
    .optional()
    .isIn(['à faire', 'en cours', 'terminé', 'bloqué'])
    .withMessage('Statut invalide'),

  query('priority')
    .optional()
    .isIn(['haute', 'moyenne', 'basse'])
    .withMessage('Priorité invalide'),

  query('sort')
    .optional()
    .isIn(['dueDate', '-dueDate', 'priority', '-priority', 'createdAt', '-createdAt'])
    .withMessage('Paramètre de tri invalide'),

  handleValidationErrors
];

export default {
  handleValidationErrors,
  validateObjectId,
  registerValidation,
  loginValidation,
  createTaskValidation,
  updateTaskValidation,
  updateStatusValidation,
  taskIdValidation,
  sendMessageValidation,
  updateProfileValidation,
  updatePasswordValidation,
  deleteAccountValidation,
  taskQueryValidation
};
