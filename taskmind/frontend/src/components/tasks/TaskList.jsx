/**
 * Liste des tâches
 * Affiche toutes les tâches avec filtrage et tri
 */

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import TaskCard from './TaskCard';
import TaskFilter from './TaskFilter';
import TaskForm from './TaskForm';
import { EmptyTasks } from '../ui/EmptyState';
import Button from '../ui/Button';
import Modal, { ConfirmModal } from '../ui/Modal';
import { CenteredSpinner } from '../ui/Spinner';
import { useTasks } from '../../hooks/useTasks';

/**
 * Composant TaskList
 */
const TaskList = () => {
  const {
    tasks,
    loading,
    stats,
    addTask,
    updateTask,
    updateTaskStatus,
    deleteTask,
    deleteAllTasks,
  } = useTasks();

  const [showAddModal, setShowAddModal] = useState(false);
  const [showDeleteAllModal, setShowDeleteAllModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    sort: '-createdAt',
  });

  // Filtrer et trier les tâches localement
  const filteredTasks = tasks.filter(task => {
    if (filters.status && task.status !== filters.status) return false;
    if (filters.priority && task.priority !== filters.priority) return false;
    return true;
  }).sort((a, b) => {
    const sortField = filters.sort.startsWith('-')
      ? filters.sort.substring(1)
      : filters.sort;
    const sortOrder = filters.sort.startsWith('-') ? -1 : 1;

    if (sortField === 'dueDate') {
      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return sortOrder * (new Date(a.dueDate) - new Date(b.dueDate));
    }

    if (sortField === 'priority') {
      const priorityOrder = { haute: 0, moyenne: 1, basse: 2 };
      return sortOrder * (priorityOrder[a.priority] - priorityOrder[b.priority]);
    }

    if (sortField === 'createdAt') {
      return sortOrder * (new Date(a.createdAt) - new Date(b.createdAt));
    }

    return 0;
  });

  // Gérer la création de tâche
  const handleAddTask = async (taskData) => {
    const result = await addTask(taskData);
    if (result.success) {
      setShowAddModal(false);
    }
    return result;
  };

  // Gérer la modification de tâche
  const handleUpdateTask = async (taskData) => {
    if (!editingTask) return;
    const result = await updateTask(editingTask._id, taskData);
    if (result.success) {
      setEditingTask(null);
    }
    return result;
  };

  // Gérer le changement de statut rapide
  const handleStatusChange = async (taskId, newStatus) => {
    await updateTaskStatus(taskId, newStatus);
  };

  // Gérer la suppression de tâche
  const handleDeleteTask = async (taskId) => {
    await deleteTask(taskId);
  };

  // Gérer la suppression de toutes les tâches
  const handleDeleteAll = async () => {
    await deleteAllTasks();
    setShowDeleteAllModal(false);
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-card h-full border border-gray-100/80">
        <CenteredSpinner message="Chargement des tâches..." />
      </div>
    );
  }

  // Calcul du pourcentage de complétion
  const completionPercent = stats.total > 0
    ? Math.round((stats.completed / stats.total) * 100)
    : 0;

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-card overflow-hidden border border-gray-100/80">
      {/* Header avec gradient subtil */}
      <div className="px-4 pt-4 pb-3 border-b bg-gradient-to-r from-slate-50 to-white">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h2 className="font-semibold text-gray-900 text-base leading-tight">
              Mes tâches
            </h2>
            {stats.total > 0 && (
              <p className="text-xs text-gray-400 mt-0.5">{completionPercent}% complété</p>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            {tasks.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDeleteAllModal(true)}
                className="text-gray-400 hover:text-red-500 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            )}
            <Button
              size="sm"
              onClick={() => setShowAddModal(true)}
              leftIcon={<Plus className="w-4 h-4" />}
              className="shadow-sm"
            >
              Ajouter
            </Button>
          </div>
        </div>

        {/* Barre de progression */}
        {stats.total > 0 && (
          <div className="mb-3">
            <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${completionPercent}%`,
                  background: 'linear-gradient(90deg, #4ECDC4 0%, #2E75B6 100%)',
                }}
              />
            </div>
          </div>
        )}

        {/* Filtres */}
        {tasks.length > 0 && (
          <TaskFilter
            filters={filters}
            onChange={setFilters}
          />
        )}
      </div>

      {/* Liste des tâches */}
      <div className="flex-1 overflow-y-auto p-3">
        {filteredTasks.length === 0 ? (
          tasks.length === 0 ? (
            <EmptyTasks onAddTask={() => setShowAddModal(true)} />
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>Aucune tâche ne correspond aux filtres.</p>
              <button
                onClick={() => setFilters({ status: '', priority: '', sort: '-createdAt' })}
                className="mt-2 text-primary hover:underline text-sm"
              >
                Réinitialiser les filtres
              </button>
            </div>
          )
        ) : (
          <div className="space-y-2.5">
            {filteredTasks.map(task => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={() => setEditingTask(task)}
                onDelete={() => handleDeleteTask(task._id)}
                onStatusChange={(status) => handleStatusChange(task._id, status)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Stats rapides redesignées avec pills colorés */}
      {stats.total > 0 && (
        <div className="px-3 py-2.5 border-t bg-gradient-to-r from-slate-50 to-white">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block" />
              {stats.completed} terminée{stats.completed > 1 ? 's' : ''}
            </span>
            {stats.inProgress > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500 inline-block" />
                {stats.inProgress} en cours
              </span>
            )}
            {stats.overdue > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-700">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
                {stats.overdue} en retard
              </span>
            )}
          </div>
        </div>
      )}

      {/* Modal d'ajout de tâche */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Ajouter une tâche"
        size="md"
      >
        <TaskForm
          onSubmit={handleAddTask}
          onCancel={() => setShowAddModal(false)}
        />
      </Modal>

      {/* Modal de modification de tâche */}
      <Modal
        isOpen={!!editingTask}
        onClose={() => setEditingTask(null)}
        title="Modifier la tâche"
        size="md"
      >
        {editingTask && (
          <TaskForm
            task={editingTask}
            onSubmit={handleUpdateTask}
            onCancel={() => setEditingTask(null)}
            isEditing
          />
        )}
      </Modal>

      {/* Modal de confirmation de suppression totale */}
      <ConfirmModal
        isOpen={showDeleteAllModal}
        onClose={() => setShowDeleteAllModal(false)}
        onConfirm={handleDeleteAll}
        title="Supprimer toutes les tâches"
        message={`Êtes-vous sûr de vouloir supprimer les ${stats.total} tâches ? Cette action est irréversible.`}
        confirmText="Tout supprimer"
      />
    </div>
  );
};

export default TaskList;
