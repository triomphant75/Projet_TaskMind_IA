/**
 * Vue calendrier hebdomadaire
 * Affiche les tâches planifiées sur une grille de 7 jours
 */

import { useMemo } from 'react';
import { format, addDays, isToday, isSameDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import TaskBlock from './TaskBlock';

/**
 * Heures de travail à afficher (8h - 20h)
 */
const WORK_HOURS = Array.from({ length: 13 }, (_, i) => i + 8); // 8h à 20h

/**
 * Noms des jours de la semaine
 */
const DAY_NAMES = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

/**
 * Composant WeekCalendar
 * @param {Object} props
 * @param {Date} props.weekStart - Premier jour de la semaine (lundi)
 * @param {Array} props.tasks - Tâches planifiées pour la semaine
 * @param {Array} props.allTasks - Toutes les tâches (pour référence)
 */
const WeekCalendar = ({ weekStart, tasks }) => {
  // Générer les jours de la semaine
  const weekDays = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  }, [weekStart]);

  // Grouper les tâches par jour
  const tasksByDay = useMemo(() => {
    const grouped = {};

    weekDays.forEach(day => {
      const dayKey = format(day, 'yyyy-MM-dd');
      grouped[dayKey] = [];
    });

    tasks.forEach(task => {
      if (task.scheduledStart) {
        const taskDate = new Date(task.scheduledStart);
        const dayKey = format(taskDate, 'yyyy-MM-dd');
        if (grouped[dayKey]) {
          grouped[dayKey].push(task);
        }
      }
    });

    // Trier par heure de début
    Object.keys(grouped).forEach(key => {
      grouped[key].sort((a, b) =>
        new Date(a.scheduledStart) - new Date(b.scheduledStart)
      );
    });

    return grouped;
  }, [tasks, weekDays]);

  // Calculer les heures totales par jour pour détecter la surcharge
  const hoursByDay = useMemo(() => {
    const hours = {};

    Object.entries(tasksByDay).forEach(([day, dayTasks]) => {
      hours[day] = dayTasks.reduce((sum, task) => sum + (task.estimatedHours || 0), 0);
    });

    return hours;
  }, [tasksByDay]);

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* En-tête des jours */}
      <div className="flex border-b bg-gray-50">
        {/* Colonne des heures */}
        <div className="w-12 flex-shrink-0" />

        {/* Colonnes des jours */}
        {weekDays.map((day, index) => {
          const dayKey = format(day, 'yyyy-MM-dd');
          const isOverloaded = hoursByDay[dayKey] > 8;
          const isTodayDay = isToday(day);

          return (
            <div
              key={index}
              className={`
                flex-1 px-2 py-2 text-center border-l
                ${isOverloaded ? 'bg-red-50' : ''}
                ${isTodayDay ? 'bg-primary/5' : ''}
              `}
            >
              <div
                className={`
                  text-xs font-medium
                  ${isTodayDay ? 'text-primary' : 'text-gray-500'}
                `}
              >
                {DAY_NAMES[index]}
              </div>
              <div
                className={`
                  text-lg font-semibold
                  ${isTodayDay ? 'text-primary' : 'text-gray-900'}
                `}
              >
                {format(day, 'd')}
              </div>
              {isOverloaded && (
                <div className="text-xs text-red-500 mt-0.5">
                  {hoursByDay[dayKey]}h
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Grille des heures */}
      <div className="flex-1 overflow-y-auto">
        <div className="flex min-h-full">
          {/* Colonne des heures */}
          <div className="w-12 flex-shrink-0 border-r bg-gray-50">
            {WORK_HOURS.map(hour => (
              <div
                key={hour}
                className="h-12 flex items-start justify-end pr-2 text-xs text-gray-400"
              >
                {hour}h
              </div>
            ))}
          </div>

          {/* Colonnes des jours avec tâches */}
          {weekDays.map((day, dayIndex) => {
            const dayKey = format(day, 'yyyy-MM-dd');
            const dayTasks = tasksByDay[dayKey] || [];
            const isTodayDay = isToday(day);

            return (
              <div
                key={dayIndex}
                className={`
                  flex-1 border-l relative
                  ${isTodayDay ? 'bg-primary/5' : ''}
                `}
              >
                {/* Lignes des heures */}
                {WORK_HOURS.map(hour => (
                  <div
                    key={hour}
                    className="h-12 border-b border-gray-100"
                  />
                ))}

                {/* Tâches planifiées */}
                {dayTasks.map((task, taskIndex) => {
                  const startDate = new Date(task.scheduledStart);
                  const startHour = startDate.getHours();
                  const startMinutes = startDate.getMinutes();

                  // Calculer la position et la hauteur
                  const topOffset = (startHour - 8) * 48 + (startMinutes / 60) * 48;
                  const height = (task.estimatedHours || 1) * 48;

                  // Si l'heure de début est avant 8h ou après 20h, ajuster
                  if (startHour < 8 || startHour >= 20) return null;

                  return (
                    <TaskBlock
                      key={task._id}
                      task={task}
                      style={{
                        position: 'absolute',
                        top: `${topOffset}px`,
                        left: '2px',
                        right: '2px',
                        height: `${Math.max(height - 4, 20)}px`,
                        zIndex: taskIndex + 1,
                      }}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default WeekCalendar;
