/**
 * Composant Spinner
 * Indicateur de chargement animé
 */

import { Loader2 } from 'lucide-react';

/**
 * Tailles disponibles
 */
const sizes = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-8 h-8',
  xl: 'w-12 h-12',
};

/**
 * Composant Spinner
 * @param {Object} props
 * @param {string} props.size - Taille du spinner (sm, md, lg, xl)
 * @param {string} props.className - Classes CSS additionnelles
 * @param {string} props.color - Couleur du spinner (classe Tailwind)
 */
const Spinner = ({
  size = 'md',
  className = '',
  color = 'text-primary',
}) => {
  const sizeClass = sizes[size] || sizes.md;

  return (
    <Loader2
      className={`animate-spin ${sizeClass} ${color} ${className}`}
      aria-label="Chargement..."
    />
  );
};

/**
 * Spinner centré dans son conteneur
 */
export const CenteredSpinner = ({
  size = 'lg',
  message = 'Chargement...',
  showMessage = true,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-8">
      <Spinner size={size} />
      {showMessage && (
        <p className="mt-4 text-gray-500 text-sm">{message}</p>
      )}
    </div>
  );
};

/**
 * Spinner en plein écran
 */
export const FullScreenSpinner = ({
  message = 'Chargement...',
  showMessage = true,
}) => {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm z-50">
      <Spinner size="xl" />
      {showMessage && (
        <p className="mt-4 text-gray-600">{message}</p>
      )}
    </div>
  );
};

export default Spinner;
