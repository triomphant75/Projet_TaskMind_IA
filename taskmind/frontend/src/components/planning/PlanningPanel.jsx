/**
 * Panneau de planning
 * Conteneur principal pour la vue calendrier
 */

import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { startOfWeek, endOfWeek, addWeeks, subWeeks, format, isThisWeek } from 'date-fns';
import { fr } from 'date-fns/locale';
import WeekCalendar from './WeekCalendar';
import { EmptyPlanning } from '../ui/EmptyState';
import Button from '../ui/Button';
import { useTasks } from '../../hooks/useTasks';

/**
 * Composant PlanningPanel
 */
const PlanningPanel = () => {
  const { scheduledTasks, tasks } = useTasks();
  const [currentDate, setCurrentDate] = useState(new Date());

  // Calculer la semaine courante
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 }); // Lundi
  const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });

  // Filtrer les tâches pour la semaine courante
  const weekTasks = useMemo(() => {
    return scheduledTasks.filter(task => {
      if (!task.scheduledStart) return false;
      const taskDate = new Date(task.scheduledStart);
      return taskDate >= weekStart && taskDate <= weekEnd;
    });
  }, [scheduledTasks, weekStart, weekEnd]);

  // Navigation
  const goToPreviousWeek = () => setCurrentDate(subWeeks(currentDate, 1));
  const goToNextWeek = () => setCurrentDate(addWeeks(currentDate, 1));
  const goToToday = () => setCurrentDate(new Date());

  // Vérifier si on est sur la semaine courante
  const isCurrentWeek = isThisWeek(currentDate, { weekStartsOn: 1 });

  // Formater le titre de la semaine
  const weekTitle = `${format(weekStart, 'd', { locale: fr })} - ${format(weekEnd, 'd MMMM yyyy', { locale: fr })}`;

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-card overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-gray-900 flex items-center">
            <CalendarIcon className="w-5 h-5 mr-2 text-primary" />
            Planning
          </h2>

          {/* Navigation */}
          <div className="flex items-center gap-2">
            <button
              onClick={goToPreviousWeek}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Semaine précédente"
            >
              <ChevronLeft className="w-5 h-5 text-gray-600" />
            </button>

            {!isCurrentWeek && (
              <Button
                variant="ghost"
                size="sm"
                onClick={goToToday}
                className="text-xs"
              >
                Aujourd'hui
              </Button>
            )}

            <button
              onClick={goToNextWeek}
              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Semaine suivante"
            >
              <ChevronRight className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Titre de la semaine */}
        <p className="text-sm text-gray-500 mt-1">
          Semaine du {weekTitle}
        </p>
      </div>

      {/* Calendrier */}
      <div className="flex-1 overflow-hidden">
        {scheduledTasks.length === 0 ? (
          <div className="h-full flex items-center justify-center p-4">
            <EmptyPlanning />
          </div>
        ) : (
          <WeekCalendar
            weekStart={weekStart}
            tasks={weekTasks}
            allTasks={tasks}
          />
        )}
      </div>

      {/* Légende */}
      <div className="px-4 py-2 border-t bg-gray-50">
        <div className="flex items-center justify-center gap-4 text-xs">
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-red-200 border border-red-300" />
            <span className="text-gray-500">Haute</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-orange-200 border border-orange-300" />
            <span className="text-gray-500">Moyenne</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 h-3 rounded bg-green-200 border border-green-300" />
            <span className="text-gray-500">Basse</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlanningPanel;
