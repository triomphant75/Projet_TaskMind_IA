/**
 * Composant EmptyState
 * Affiche un état vide avec icône, message et action optionnelle
 */

import { Inbox, CheckCircle, MessageSquare, Calendar } from 'lucide-react';
import Button from './Button';

/**
 * Icônes prédéfinies par type
 */
const icons = {
  tasks: Inbox,
  completed: CheckCircle,
  chat: MessageSquare,
  calendar: Calendar,
  default: Inbox,
};

/**
 * Composant EmptyState
 * @param {Object} props
 * @param {string} props.type - Type d'état vide (tasks, completed, chat, calendar)
 * @param {string} props.title - Titre principal
 * @param {string} props.description - Description secondaire
 * @param {string} props.actionLabel - Texte du bouton d'action
 * @param {function} props.onAction - Fonction appelée au clic sur l'action
 * @param {React.ReactNode} props.icon - Icône personnalisée
 */
const EmptyState = ({
  type = 'default',
  title = 'Aucun élément',
  description = 'Il n\'y a rien à afficher pour le moment.',
  actionLabel,
  onAction,
  icon: CustomIcon,
}) => {
  const IconComponent = CustomIcon || icons[type] || icons.default;

  return (
    <div className="flex flex-col items-center justify-center p-8 text-center">
      {/* Icône */}
      <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mb-4">
        <IconComponent className="w-8 h-8 text-gray-400" />
      </div>

      {/* Titre */}
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        {title}
      </h3>

      {/* Description */}
      <p className="text-gray-500 text-sm max-w-sm mb-6">
        {description}
      </p>

      {/* Action */}
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="primary">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

/**
 * État vide pour les tâches
 */
export const EmptyTasks = ({ onAddTask }) => (
  <EmptyState
    type="tasks"
    title="Aucune tâche"
    description="Vous n'avez pas encore de tâches. Commencez par en créer une ou demandez à l'IA de vous aider."
    actionLabel={onAddTask ? "Ajouter une tâche" : undefined}
    onAction={onAddTask}
  />
);

/**
 * État vide pour le chat
 */
export const EmptyChat = () => (
  <EmptyState
    type="chat"
    title="Commencez la conversation"
    description="Décrivez vos tâches ou projets, et TaskMind vous aidera à les organiser et planifier."
  />
);

/**
 * État vide pour le planning
 */
export const EmptyPlanning = () => (
  <EmptyState
    type="calendar"
    title="Aucune tâche planifiée"
    description="Demandez à l'IA de créer un planning pour voir vos tâches organisées ici."
  />
);

export default EmptyState;
