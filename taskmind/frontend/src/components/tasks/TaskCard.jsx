/**
 * Carte de tâche
 * Affiche les informations d'une tâche avec actions
 */

import { useState } from 'react';
import { Check, Edit2, Trash2, Clock, Calendar, MoreVertical, AlertTriangle } from 'lucide-react';
import { format, formatDistanceToNow, isPast, isToday, isTomorrow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { PriorityBadge, StatusBadge } from '../ui/Badge';
import { ConfirmModal } from '../ui/Modal';

/**
 * Composant TaskCard
 * @param {Object} props
 * @param {Object} props.task - Données de la tâche
 * @param {function} props.onEdit - Fonction d'édition
 * @param {function} props.onDelete - Fonction de suppression
 * @param {function} props.onStatusChange - Fonction de changement de statut
 */
const TaskCard = ({ task, onEdit, onDelete, onStatusChange }) => {
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Calculer si la tâche est en retard
  const isOverdue = task.dueDate &&
    isPast(new Date(task.dueDate)) &&
    task.status !== 'terminé';

  // Calculer si l'échéance est proche (moins de 48h)
  const isDueSoon = task.dueDate && !isOverdue && (() => {
    const due = new Date(task.dueDate);
    const now = new Date();
    const diffHours = (due - now) / (1000 * 60 * 60);
    return diffHours <= 48 && diffHours > 0;
  })();

  // Formater la date d'échéance
  const formatDueDate = () => {
    if (!task.dueDate) return null;

    const date = new Date(task.dueDate);

    if (isToday(date)) {
      return "Aujourd'hui";
    }
    if (isTomorrow(date)) {
      return "Demain";
    }
    if (isPast(date)) {
      return `En retard (${formatDistanceToNow(date, { locale: fr, addSuffix: true })})`;
    }

    return format(date, 'dd MMM', { locale: fr });
  };

  // Marquer comme terminé rapidement
  const handleQuickComplete = (e) => {
    e.stopPropagation();
    if (task.status === 'terminé') {
      onStatusChange('à faire');
    } else {
      onStatusChange('terminé');
    }
  };

  // Supprimer la tâche
  const handleDelete = () => {
    onDelete();
    setShowDeleteModal(false);
  };

  // Déterminer la couleur de bordure gauche selon priorité (overdue override en rouge)
  const borderColorClass = isOverdue
    ? 'border-l-red-500'
    : task.priority === 'haute'
      ? 'border-l-red-500'
      : task.priority === 'moyenne'
        ? 'border-l-orange-400'
        : 'border-l-green-500';

  // Fond légèrement teinté pour les tâches haute priorité non terminées
  const bgClass = task.priority === 'haute' && task.status !== 'terminé' && !isOverdue
    ? 'bg-red-50/30'
    : 'bg-white';

  return (
    <>
      <div
        className={`
          group relative rounded-xl shadow-card p-4
          border border-gray-100/80
          border-l-4 ${borderColorClass}
          ${bgClass}
          ${task.status === 'terminé' ? 'opacity-60' : ''}
          hover:shadow-card-hover hover:-translate-y-0.5
          transition-all duration-200 cursor-default
        `}
      >
        <div className="flex items-start gap-3">
          {/* Bouton compléter - plus grand et plus visible */}
          <button
            onClick={handleQuickComplete}
            className={`
              flex-shrink-0 w-7 h-7 rounded-full border-2 mt-0.5
              flex items-center justify-center
              transition-all duration-200
              ${task.status === 'terminé'
                ? 'bg-green-500 border-green-500 text-white shadow-sm'
                : 'border-gray-300 hover:border-green-500 hover:bg-green-50 hover:scale-110'
              }
            `}
            aria-label={task.status === 'terminé' ? 'Marquer non terminée' : 'Marquer terminée'}
          >
            {task.status === 'terminé' && <Check className="w-4 h-4" />}
          </button>

          {/* Contenu principal */}
          <div className="flex-1 min-w-0">
            {/* Titre */}
            <h3
              className={`
                font-medium text-gray-900 text-sm leading-tight
                ${task.status === 'terminé' ? 'line-through text-gray-500' : ''}
              `}
            >
              {task.title}
            </h3>

            {/* Description */}
            {task.description && (
              <p className="text-xs text-gray-500 mt-1 line-clamp-2">
                {task.description}
              </p>
            )}

            {/* Métadonnées */}
            <div className="flex flex-wrap items-center gap-2 mt-2">
              {/* Priorité */}
              <PriorityBadge priority={task.priority} size="sm" />

              {/* Statut si non "à faire" */}
              {task.status !== 'à faire' && task.status !== 'terminé' && (
                <StatusBadge status={task.status} size="sm" />
              )}

              {/* Échéance */}
              {task.dueDate && (
                <span
                  className={`
                    inline-flex items-center text-xs
                    ${isOverdue ? 'text-red-500' : isDueSoon ? 'text-orange-500' : 'text-gray-500'}
                  `}
                >
                  <Calendar className="w-3 h-3 mr-1" />
                  {formatDueDate()}
                </span>
              )}

              {/* Durée estimée */}
              {task.estimatedHours && (
                <span className="inline-flex items-center text-xs text-gray-500">
                  <Clock className="w-3 h-3 mr-1" />
                  {task.estimatedHours}h
                </span>
              )}

              {/* Indicateur en retard */}
              {isOverdue && (
                <AlertTriangle className="w-4 h-4 text-red-500" />
              )}
            </div>

            {/* Tags */}
            {task.tags && task.tags.length > 0 && (
              <div className="flex flex-wrap gap-1 mt-2">
                {task.tags.slice(0, 3).map((tag, index) => (
                  <span
                    key={index}
                    className="px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded text-xs"
                  >
                    {tag}
                  </span>
                ))}
                {task.tags.length > 3 && (
                  <span className="text-xs text-gray-400">
                    +{task.tags.length - 3}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Menu d'actions */}
          <div className="relative flex-shrink-0">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-1 rounded hover:bg-gray-100 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <MoreVertical className="w-4 h-4 text-gray-400" />
            </button>

            {showMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowMenu(false)}
                />
                <div className="absolute right-0 top-8 z-20 bg-white rounded-lg shadow-lg border py-1 min-w-[120px]">
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      onEdit();
                    }}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center"
                  >
                    <Edit2 className="w-4 h-4 mr-2 text-gray-400" />
                    Modifier
                  </button>
                  <button
                    onClick={() => {
                      setShowMenu(false);
                      setShowDeleteModal(true);
                    }}
                    className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center text-red-600"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Supprimer
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modal de confirmation de suppression */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Supprimer la tâche"
        message={`Êtes-vous sûr de vouloir supprimer "${task.title}" ? Cette action est irréversible.`}
        confirmText="Supprimer"
      />
    </>
  );
};

export default TaskCard;
