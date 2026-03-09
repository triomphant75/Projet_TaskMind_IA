/**
 * Contrôleur des tâches
 * Gère les opérations CRUD sur les tâches
 */

import Task from '../models/Task.js';
import { successResponse, errorResponse, ErrorCodes } from '../utils/response.utils.js';

// ==============================================
// RÉCUPÉRER TOUTES LES TÂCHES
// ==============================================

/**
 * GET /api/tasks
 * Récupère toutes les tâches de l'utilisateur connecté
 * Query params: status, priority, sort
 */
export const getTasks = async (req, res) => {
  try {
    const userId = req.userId;
    const { status, priority, sort } = req.query;

    // Construire les filtres
    const filters = { status, priority, sort };

    // Récupérer les tâches
    const tasks = await Task.findByUser(userId, filters);

    res.json(
      successResponse({ tasks }, 'Tâches récupérées')
    );

  } catch (error) {
    console.error('Erreur getTasks:', error);
    res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors de la récupération des tâches')
    );
  }
};

// ==============================================
// RÉCUPÉRER UNE TÂCHE
// ==============================================

/**
 * GET /api/tasks/:id
 * Récupère une tâche spécifique
 */
export const getTask = async (req, res) => {
  try {
    const userId = req.userId;
    const taskId = req.params.id;

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json(
        errorResponse(ErrorCodes.TASK_NOT_FOUND, 'Tâche non trouvée')
      );
    }

    // Vérifier que la tâche appartient à l'utilisateur
    if (!task.belongsTo(userId)) {
      return res.status(403).json(
        errorResponse(ErrorCodes.TASK_UNAUTHORIZED, 'Accès non autorisé à cette tâche')
      );
    }

    res.json(
      successResponse({ task }, 'Tâche récupérée')
    );

  } catch (error) {
    console.error('Erreur getTask:', error);
    res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors de la récupération de la tâche')
    );
  }
};

// ==============================================
// CRÉER UNE TÂCHE
// ==============================================

/**
 * POST /api/tasks
 * Crée une nouvelle tâche
 */
export const createTask = async (req, res) => {
  try {
    const userId = req.userId;
    const {
      title,
      description,
      priority,
      status,
      dueDate,
      estimatedHours,
      tags,
      scheduledStart
    } = req.body;

    const task = await Task.create({
      userId,
      title,
      description: description || '',
      priority: priority || 'moyenne',
      status: status || 'à faire',
      dueDate: dueDate ? new Date(dueDate) : null,
      estimatedHours: estimatedHours || 1,
      tags: tags || [],
      scheduledStart: scheduledStart ? new Date(scheduledStart) : null
    });

    res.status(201).json(
      successResponse({ task }, 'Tâche créée avec succès')
    );

  } catch (error) {
    console.error('Erreur createTask:', error);
    res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors de la création de la tâche')
    );
  }
};

// ==============================================
// MODIFIER UNE TÂCHE
// ==============================================

/**
 * PUT /api/tasks/:id
 * Modifie une tâche existante
 */
export const updateTask = async (req, res) => {
  try {
    const userId = req.userId;
    const taskId = req.params.id;

    // Récupérer la tâche existante
    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json(
        errorResponse(ErrorCodes.TASK_NOT_FOUND, 'Tâche non trouvée')
      );
    }

    // Vérifier que la tâche appartient à l'utilisateur
    if (!task.belongsTo(userId)) {
      return res.status(403).json(
        errorResponse(ErrorCodes.TASK_UNAUTHORIZED, 'Accès non autorisé à cette tâche')
      );
    }

    // Champs autorisés à la modification
    const allowedFields = [
      'title',
      'description',
      'priority',
      'status',
      'dueDate',
      'estimatedHours',
      'tags',
      'scheduledStart',
      'dependencies'
    ];

    // Appliquer les modifications
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        if (field === 'dueDate' || field === 'scheduledStart') {
          task[field] = req.body[field] ? new Date(req.body[field]) : null;
        } else {
          task[field] = req.body[field];
        }
      }
    });

    // Sauvegarder
    await task.save();

    res.json(
      successResponse({ task }, 'Tâche modifiée avec succès')
    );

  } catch (error) {
    console.error('Erreur updateTask:', error);
    res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors de la modification de la tâche')
    );
  }
};

// ==============================================
// MODIFIER LE STATUT D'UNE TÂCHE
// ==============================================

/**
 * PATCH /api/tasks/:id/status
 * Modifie uniquement le statut d'une tâche
 */
export const updateTaskStatus = async (req, res) => {
  try {
    const userId = req.userId;
    const taskId = req.params.id;
    const { status } = req.body;

    // Récupérer la tâche existante
    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json(
        errorResponse(ErrorCodes.TASK_NOT_FOUND, 'Tâche non trouvée')
      );
    }

    // Vérifier que la tâche appartient à l'utilisateur
    if (!task.belongsTo(userId)) {
      return res.status(403).json(
        errorResponse(ErrorCodes.TASK_UNAUTHORIZED, 'Accès non autorisé à cette tâche')
      );
    }

    // Mettre à jour le statut
    await task.updateStatus(status);

    res.json(
      successResponse({ task }, 'Statut mis à jour')
    );

  } catch (error) {
    console.error('Erreur updateTaskStatus:', error);
    res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors de la mise à jour du statut')
    );
  }
};

// ==============================================
// SUPPRIMER UNE TÂCHE
// ==============================================

/**
 * DELETE /api/tasks/:id
 * Supprime une tâche
 */
export const deleteTask = async (req, res) => {
  try {
    const userId = req.userId;
    const taskId = req.params.id;

    // Récupérer la tâche existante
    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json(
        errorResponse(ErrorCodes.TASK_NOT_FOUND, 'Tâche non trouvée')
      );
    }

    // Vérifier que la tâche appartient à l'utilisateur
    if (!task.belongsTo(userId)) {
      return res.status(403).json(
        errorResponse(ErrorCodes.TASK_UNAUTHORIZED, 'Accès non autorisé à cette tâche')
      );
    }

    // Supprimer la tâche
    await Task.deleteOne({ _id: taskId });

    res.json(
      successResponse(null, 'Tâche supprimée avec succès')
    );

  } catch (error) {
    console.error('Erreur deleteTask:', error);
    res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors de la suppression de la tâche')
    );
  }
};

// ==============================================
// SUPPRIMER TOUTES LES TÂCHES
// ==============================================

/**
 * DELETE /api/tasks
 * Supprime toutes les tâches de l'utilisateur
 */
export const deleteAllTasks = async (req, res) => {
  try {
    const userId = req.userId;

    const result = await Task.deleteAllByUser(userId);

    res.json(
      successResponse(
        { deletedCount: result.deletedCount },
        `${result.deletedCount} tâche(s) supprimée(s)`
      )
    );

  } catch (error) {
    console.error('Erreur deleteAllTasks:', error);
    res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors de la suppression des tâches')
    );
  }
};

// ==============================================
// STATISTIQUES DES TÂCHES
// ==============================================

/**
 * GET /api/tasks/stats
 * Récupère les statistiques des tâches de l'utilisateur
 */
export const getTaskStats = async (req, res) => {
  try {
    const userId = req.userId;

    const stats = await Task.countByStatus(userId);
    const tasks = await Task.find({ userId });

    // Calculer des stats supplémentaires
    let totalEstimatedHours = 0;
    let overdueTasks = 0;
    const now = new Date();

    tasks.forEach(task => {
      totalEstimatedHours += task.estimatedHours || 0;
      if (task.dueDate && new Date(task.dueDate) < now && task.status !== 'terminé') {
        overdueTasks++;
      }
    });

    res.json(
      successResponse({
        byStatus: stats,
        totalTasks: tasks.length,
        totalEstimatedHours,
        overdueTasks
      }, 'Statistiques récupérées')
    );

  } catch (error) {
    console.error('Erreur getTaskStats:', error);
    res.status(500).json(
      errorResponse(ErrorCodes.SERVER_ERROR, 'Erreur lors de la récupération des statistiques')
    );
  }
};

export default {
  getTasks,
  getTask,
  createTask,
  updateTask,
  updateTaskStatus,
  deleteTask,
  deleteAllTasks,
  getTaskStats
};
