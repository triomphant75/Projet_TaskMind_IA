/**
 * Contexte des tâches
 * Gère l'état global des tâches et les opérations CRUD
 */

import { createContext, useContext, useState, useCallback, useMemo } from 'react';
import * as taskApi from '../api/task.api';
import toast from 'react-hot-toast';

// Création du contexte
const TaskContext = createContext(null);

/**
 * Provider du contexte des tâches
 */
export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ==============================================
  // OPÉRATIONS CRUD
  // ==============================================

  /**
   * Récupère toutes les tâches
   */
  const fetchTasks = useCallback(async (filters = {}) => {
    setLoading(true);
    setError(null);

    try {
      const { tasks: fetchedTasks } = await taskApi.getTasks(filters);
      setTasks(fetchedTasks || []);
      return fetchedTasks;
    } catch (err) {
      const message = err.response?.data?.message || 'Erreur lors du chargement des tâches';
      setError(message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Rafraîchit les tâches (alias pour fetchTasks sans paramètres)
   */
  const refreshTasks = useCallback(async () => {
    return fetchTasks();
  }, [fetchTasks]);

  /**
   * Ajoute une nouvelle tâche
   */
  const addTask = useCallback(async (taskData) => {
    try {
      const { task: newTask } = await taskApi.createTask(taskData);
      setTasks(prev => [newTask, ...prev]);
      toast.success('Tâche créée');
      return { success: true, task: newTask };
    } catch (err) {
      const message = err.response?.data?.message || 'Erreur lors de la création';
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  /**
   * Met à jour une tâche
   */
  const updateTask = useCallback(async (taskId, taskData) => {
    try {
      const { task: updatedTask } = await taskApi.updateTask(taskId, taskData);
      setTasks(prev => prev.map(t => t._id === taskId ? updatedTask : t));
      toast.success('Tâche mise à jour');
      return { success: true, task: updatedTask };
    } catch (err) {
      const message = err.response?.data?.message || 'Erreur lors de la mise à jour';
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  /**
   * Met à jour uniquement le statut d'une tâche
   */
  const updateTaskStatus = useCallback(async (taskId, status) => {
    try {
      const { task: updatedTask } = await taskApi.updateTaskStatus(taskId, status);
      setTasks(prev => prev.map(t => t._id === taskId ? updatedTask : t));
      return { success: true, task: updatedTask };
    } catch (err) {
      const message = err.response?.data?.message || 'Erreur lors de la mise à jour du statut';
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  /**
   * Supprime une tâche
   */
  const deleteTask = useCallback(async (taskId) => {
    try {
      await taskApi.deleteTask(taskId);
      setTasks(prev => prev.filter(t => t._id !== taskId));
      toast.success('Tâche supprimée');
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.message || 'Erreur lors de la suppression';
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  /**
   * Supprime toutes les tâches
   */
  const deleteAllTasks = useCallback(async () => {
    try {
      const { deletedCount } = await taskApi.deleteAllTasks();
      setTasks([]);
      toast.success(`${deletedCount} tâche(s) supprimée(s)`);
      return { success: true, deletedCount };
    } catch (err) {
      const message = err.response?.data?.message || 'Erreur lors de la suppression';
      toast.error(message);
      return { success: false, error: message };
    }
  }, []);

  // ==============================================
  // MÉTRIQUES CALCULÉES
  // ==============================================

  const tasksByPriority = useMemo(() => {
    return {
      haute: tasks.filter(t => t.priority === 'haute'),
      moyenne: tasks.filter(t => t.priority === 'moyenne'),
      basse: tasks.filter(t => t.priority === 'basse'),
    };
  }, [tasks]);

  const tasksByStatus = useMemo(() => {
    return {
      'à faire': tasks.filter(t => t.status === 'à faire'),
      'en cours': tasks.filter(t => t.status === 'en cours'),
      'terminé': tasks.filter(t => t.status === 'terminé'),
      'bloqué': tasks.filter(t => t.status === 'bloqué'),
    };
  }, [tasks]);

  const overdueTasks = useMemo(() => {
    const now = new Date();
    return tasks.filter(t => {
      if (!t.dueDate || t.status === 'terminé') return false;
      return new Date(t.dueDate) < now;
    });
  }, [tasks]);

  const scheduledTasks = useMemo(() => {
    return tasks.filter(t => t.scheduledStart);
  }, [tasks]);

  const stats = useMemo(() => {
    return {
      total: tasks.length,
      completed: tasksByStatus['terminé'].length,
      inProgress: tasksByStatus['en cours'].length,
      todo: tasksByStatus['à faire'].length,
      blocked: tasksByStatus['bloqué'].length,
      overdue: overdueTasks.length,
      highPriority: tasksByPriority.haute.length,
    };
  }, [tasks, tasksByStatus, tasksByPriority, overdueTasks]);

  // ==============================================
  // VALEUR DU CONTEXTE
  // ==============================================

  const value = {
    // État
    tasks,
    loading,
    error,

    // Opérations
    fetchTasks,
    refreshTasks,
    addTask,
    updateTask,
    updateTaskStatus,
    deleteTask,
    deleteAllTasks,

    // Métriques
    tasksByPriority,
    tasksByStatus,
    overdueTasks,
    scheduledTasks,
    stats,
  };

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
};

/**
 * Hook personnalisé pour utiliser le contexte des tâches
 */
export const useTaskContext = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTaskContext doit être utilisé dans un TaskProvider');
  }
  return context;
};

export default TaskContext;
