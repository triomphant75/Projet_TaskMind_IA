/**
 * Filtres et tri des tâches
 */

import { Filter, ArrowUpDown } from 'lucide-react';

/**
 * Options de statut
 */
const statusOptions = [
  { value: '', label: 'Tous les statuts' },
  { value: 'à faire', label: 'À faire' },
  { value: 'en cours', label: 'En cours' },
  { value: 'terminé', label: 'Terminé' },
  { value: 'bloqué', label: 'Bloqué' },
];

/**
 * Options de priorité
 */
const priorityOptions = [
  { value: '', label: 'Toutes les priorités' },
  { value: 'haute', label: 'Haute' },
  { value: 'moyenne', label: 'Moyenne' },
  { value: 'basse', label: 'Basse' },
];

/**
 * Options de tri
 */
const sortOptions = [
  { value: '-createdAt', label: 'Plus récentes' },
  { value: 'createdAt', label: 'Plus anciennes' },
  { value: 'dueDate', label: 'Échéance proche' },
  { value: '-dueDate', label: 'Échéance lointaine' },
  { value: 'priority', label: 'Priorité haute d\'abord' },
  { value: '-priority', label: 'Priorité basse d\'abord' },
];

/**
 * Composant TaskFilter
 * @param {Object} props
 * @param {Object} props.filters - Filtres actuels {status, priority, sort}
 * @param {function} props.onChange - Fonction de mise à jour des filtres
 */
const TaskFilter = ({ filters, onChange }) => {
  const handleChange = (field, value) => {
    onChange({
      ...filters,
      [field]: value,
    });
  };

  return (
    <div className="flex flex-wrap gap-2">
      {/* Filtre par statut */}
      <div className="relative flex-1 min-w-[120px]">
        <select
          value={filters.status}
          onChange={(e) => handleChange('status', e.target.value)}
          className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 pr-8 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
        >
          {statusOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <Filter className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
      </div>

      {/* Filtre par priorité */}
      <div className="relative flex-1 min-w-[120px]">
        <select
          value={filters.priority}
          onChange={(e) => handleChange('priority', e.target.value)}
          className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 pr-8 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
        >
          {priorityOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <Filter className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
      </div>

      {/* Tri */}
      <div className="relative flex-1 min-w-[140px]">
        <select
          value={filters.sort}
          onChange={(e) => handleChange('sort', e.target.value)}
          className="w-full appearance-none bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 pr-8 text-xs focus:outline-none focus:ring-1 focus:ring-primary"
        >
          {sortOptions.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ArrowUpDown className="absolute right-2 top-1/2 -translate-y-1/2 w-3 h-3 text-gray-400 pointer-events-none" />
      </div>
    </div>
  );
};

export default TaskFilter;
