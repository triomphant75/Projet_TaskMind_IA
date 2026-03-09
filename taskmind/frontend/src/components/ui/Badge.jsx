/**
 * Composant Badge
 * Affiche un badge coloré pour les priorités et statuts
 */

/**
 * Couleurs selon la priorité
 */
const priorityColors = {
  haute: 'bg-red-100 text-red-700 border-red-200',
  moyenne: 'bg-orange-100 text-orange-700 border-orange-200',
  basse: 'bg-green-100 text-green-700 border-green-200',
};

/**
 * Couleurs selon le statut
 */
const statusColors = {
  'à faire': 'bg-gray-100 text-gray-700 border-gray-200',
  'en cours': 'bg-blue-100 text-blue-700 border-blue-200',
  'terminé': 'bg-green-100 text-green-700 border-green-200',
  'bloqué': 'bg-red-100 text-red-700 border-red-200',
};

/**
 * Tailles disponibles
 */
const sizes = {
  sm: 'px-1.5 py-0.5 text-xs',
  md: 'px-2 py-0.5 text-xs',
  lg: 'px-3 py-1 text-sm',
};

/**
 * Composant Badge
 * @param {Object} props
 * @param {string} props.type - Type de badge ('priority' ou 'status')
 * @param {string} props.value - Valeur (priorité ou statut)
 * @param {string} props.size - Taille du badge (sm, md, lg)
 * @param {boolean} props.withDot - Affiche un point coloré
 * @param {string} props.className - Classes CSS additionnelles
 */
const Badge = ({
  type = 'priority',
  value,
  size = 'md',
  withDot = false,
  className = '',
}) => {
  // Déterminer les couleurs selon le type
  const colors = type === 'priority' ? priorityColors : statusColors;
  const colorClass = colors[value] || colors['moyenne'] || colors['à faire'];
  const sizeClass = sizes[size] || sizes.md;

  // Point coloré selon la priorité
  const dotColors = {
    haute: 'bg-red-500',
    moyenne: 'bg-orange-500',
    basse: 'bg-green-500',
  };

  return (
    <span
      className={`
        inline-flex items-center
        font-medium rounded-full border
        ${colorClass}
        ${sizeClass}
        ${className}
      `}
    >
      {withDot && type === 'priority' && (
        <span
          className={`w-1.5 h-1.5 rounded-full mr-1.5 ${dotColors[value] || 'bg-gray-500'}`}
        />
      )}
      {value}
    </span>
  );
};

/**
 * Composant spécialisé pour les priorités
 */
export const PriorityBadge = ({ priority, size = 'md', withDot = true }) => (
  <Badge type="priority" value={priority} size={size} withDot={withDot} />
);

/**
 * Composant spécialisé pour les statuts
 */
export const StatusBadge = ({ status, size = 'md' }) => (
  <Badge type="status" value={status} size={size} />
);

export default Badge;
