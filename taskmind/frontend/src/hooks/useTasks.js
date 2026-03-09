/**
 * Hook personnalisé pour la gestion des tâches
 * Wrapper autour de useTaskContext avec des utilitaires supplémentaires
 */

import { useEffect } from 'react';
import { useTaskContext } from '../context/TaskContext';

/**
 * Hook pour accéder aux fonctionnalités de gestion des tâches
 * @param {boolean} autoFetch - Charger automatiquement les tâches au montage
 */
export const useTasks = (autoFetch = false) => {
  const context = useTaskContext();

  // Charger les tâches automatiquement si demandé
  useEffect(() => {
    if (autoFetch && context.tasks.length === 0 && !context.loading) {
      context.fetchTasks();
    }
  }, [autoFetch]);

  return {
    // État
    tasks: context.tasks,
    loading: context.loading,
    error: context.error,

    // Opérations CRUD
    fetchTasks: context.fetchTasks,
    refreshTasks: context.refreshTasks,
    addTask: context.addTask,
    updateTask: context.updateTask,
    updateTaskStatus: context.updateTaskStatus,
    deleteTask: context.deleteTask,
    deleteAllTasks: context.deleteAllTasks,

    // Données groupées
    tasksByPriority: context.tasksByPriority,
    tasksByStatus: context.tasksByStatus,
    overdueTasks: context.overdueTasks,
    scheduledTasks: context.scheduledTasks,

    // Statistiques
    stats: context.stats,

    // Utilitaires
    hasOverdueTasks: context.overdueTasks.length > 0,
    hasBlockedTasks: context.tasksByStatus['bloqué']?.length > 0,
    completionRate: context.stats.total > 0
      ? Math.round((context.stats.completed / context.stats.total) * 100)
      : 0,
  };
};

export default useTasks;
