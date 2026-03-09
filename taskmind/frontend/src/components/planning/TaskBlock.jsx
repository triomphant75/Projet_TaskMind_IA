/**
 * Bloc de tâche sur le calendrier
 * Représente une tâche planifiée avec couleur selon la priorité
 */

import { useState } from 'react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Clock, Calendar } from 'lucide-react';

/**
 * Couleurs selon la priorité
 */
const priorityColors = {
  haute: {
    bg: 'bg-red-100',
    border: 'border-red-300',
    text: 'text-red-800',
    hover: 'hover:bg-red-200',
  },
  moyenne: {
    bg: 'bg-orange-100',
    border: 'border-orange-300',
    text: 'text-orange-800',
    hover: 'hover:bg-orange-200',
  },
  basse: {
    bg: 'bg-green-100',
    border: 'border-green-300',
    text: 'text-green-800',
    hover: 'hover:bg-green-200',
  },
};

/**
 * Composant TaskBlock
 * @param {Object} props
 * @param {Object} props.task - Données de la tâche
 * @param {Object} props.style - Styles de positionnement
 */
const TaskBlock = ({ task, style }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const colors = priorityColors[task.priority] || priorityColors.moyenne;

  // Formater l'heure de début
  const startTime = task.scheduledStart
    ? format(new Date(task.scheduledStart), 'HH:mm', { locale: fr })
    : '';

  // Formater l'heure de fin
  const endTime = task.scheduledStart && task.estimatedHours
    ? format(
        new Date(new Date(task.scheduledStart).getTime() + task.estimatedHours * 60 * 60 * 1000),
        'HH:mm',
        { locale: fr }
      )
    : '';

  // Calculer si le bloc est assez grand pour afficher le contenu
  const blockHeight = parseFloat(style.height) || 48;
  const isSmall = blockHeight < 40;

  return (
    <div
      className={`
        rounded-lg border overflow-hidden cursor-pointer
        transition-all duration-150
        ${colors.bg} ${colors.border} ${colors.hover}
      `}
      style={style}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      {/* Contenu du bloc */}
      <div className={`px-2 py-1 h-full ${colors.text}`}>
        {/* Titre (toujours visible) */}
        <p
          className={`
            font-medium leading-tight truncate
            ${isSmall ? 'text-xs' : 'text-xs'}
          `}
        >
          {task.title}
        </p>

        {/* Horaires (si assez de place) */}
        {!isSmall && (
          <p className="text-xs opacity-70 mt-0.5">
            {startTime} - {endTime}
          </p>
        )}
      </div>

      {/* Tooltip au survol */}
      {showTooltip && (
        <div
          className="absolute z-50 bg-white rounded-lg shadow-lg border p-3 min-w-[200px]"
          style={{
            bottom: '100%',
            left: '50%',
            transform: 'translateX(-50%)',
            marginBottom: '8px',
          }}
        >
          {/* Titre */}
          <h4 className="font-medium text-gray-900 text-sm mb-2">
            {task.title}
          </h4>

          {/* Description */}
          {task.description && (
            <p className="text-xs text-gray-500 mb-2 line-clamp-2">
              {task.description}
            </p>
          )}

          {/* Infos */}
          <div className="flex flex-col gap-1 text-xs text-gray-600">
            <div className="flex items-center">
              <Clock className="w-3 h-3 mr-1" />
              {startTime} - {endTime} ({task.estimatedHours}h)
            </div>

            {task.dueDate && (
              <div className="flex items-center">
                <Calendar className="w-3 h-3 mr-1" />
                Échéance: {format(new Date(task.dueDate), 'dd MMM', { locale: fr })}
              </div>
            )}
          </div>

          {/* Badge de priorité */}
          <div className="mt-2">
            <span
              className={`
                inline-block px-2 py-0.5 rounded-full text-xs font-medium
                ${colors.bg} ${colors.text}
              `}
            >
              {task.priority}
            </span>
          </div>

          {/* Flèche du tooltip */}
          <div
            className="absolute w-3 h-3 bg-white border-b border-r transform rotate-45"
            style={{
              bottom: '-6px',
              left: '50%',
              marginLeft: '-6px',
            }}
          />
        </div>
      )}
    </div>
  );
};

export default TaskBlock;
