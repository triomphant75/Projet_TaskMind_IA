/**
 * Routes des tâches
 * /api/tasks
 */

import { Router } from 'express';
import {
  getTasks,
  getTask,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  deleteAllTasks,
  getTaskStats
} from '../controllers/task.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import {
  createTaskValidation,
  updateTaskValidation,
  updateStatusValidation,
  taskIdValidation,
  taskQueryValidation
} from '../middleware/validate.middleware.js';

const router = Router();

// Toutes les routes nécessitent une authentification
router.use(authenticate);

// ==============================================
// ROUTES CRUD
// ==============================================

/**
 * GET /api/tasks
 * Récupère toutes les tâches de l'utilisateur
 * Query params: status, priority, sort
 */
router.get('/', taskQueryValidation, getTasks);

/**
 * GET /api/tasks/stats
 * Récupère les statistiques des tâches
 */
router.get('/stats', getTaskStats);

/**
 * GET /api/tasks/:id
 * Récupère une tâche spécifique
 */
router.get('/:id', taskIdValidation, getTask);

/**
 * POST /api/tasks
 * Crée une nouvelle tâche
 */
router.post('/', createTaskValidation, createTask);

/**
 * PUT /api/tasks/:id
 * Modifie une tâche existante
 */
router.put('/:id', updateTaskValidation, updateTask);

/**
 * PATCH /api/tasks/:id/status
 * Modifie uniquement le statut d'une tâche
 */
router.patch('/:id/status', updateStatusValidation, updateTaskStatus);

/**
 * DELETE /api/tasks/:id
 * Supprime une tâche
 */
router.delete('/:id', taskIdValidation, deleteTask);

/**
 * DELETE /api/tasks
 * Supprime toutes les tâches de l'utilisateur
 */
router.delete('/', deleteAllTasks);

export default router;
