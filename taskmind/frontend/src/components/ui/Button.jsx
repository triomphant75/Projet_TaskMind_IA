/**
 * Composant Button réutilisable
 * Supporte plusieurs variantes et états
 */

import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

/**
 * Variantes de style pour le bouton
 */
const variants = {
  primary: 'bg-primary text-white hover:bg-primary-light focus:ring-primary',
  secondary: 'bg-gray-100 text-gray-700 hover:bg-gray-200 focus:ring-gray-300',
  accent: 'bg-accent text-white hover:bg-accent-light focus:ring-accent',
  danger: 'bg-red-500 text-white hover:bg-red-600 focus:ring-red-500',
  ghost: 'bg-transparent text-gray-600 hover:bg-gray-100 focus:ring-gray-300',
  outline: 'bg-transparent border-2 border-primary text-primary hover:bg-primary hover:text-white focus:ring-primary',
};

/**
 * Tailles disponibles
 */
const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
};

/**
 * Composant Button
 * @param {Object} props
 * @param {string} props.variant - Variante de style (primary, secondary, accent, danger, ghost, outline)
 * @param {string} props.size - Taille du bouton (sm, md, lg)
 * @param {boolean} props.loading - Affiche un spinner de chargement
 * @param {boolean} props.disabled - Désactive le bouton
 * @param {boolean} props.fullWidth - Prend toute la largeur disponible
 * @param {React.ReactNode} props.leftIcon - Icône à gauche du texte
 * @param {React.ReactNode} props.rightIcon - Icône à droite du texte
 * @param {React.ReactNode} props.children - Contenu du bouton
 */
const Button = forwardRef(({
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  children,
  className = '',
  type = 'button',
  ...props
}, ref) => {
  const isDisabled = disabled || loading;

  const baseStyles = `
    inline-flex items-center justify-center
    font-medium rounded-lg
    transition-all duration-200
    focus:outline-none focus:ring-2 focus:ring-offset-2
    disabled:opacity-50 disabled:cursor-not-allowed
  `;

  const variantStyles = variants[variant] || variants.primary;
  const sizeStyles = sizes[size] || sizes.md;
  const widthStyles = fullWidth ? 'w-full' : '';

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      className={`${baseStyles} ${variantStyles} ${sizeStyles} ${widthStyles} ${className}`}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-5 h-5 animate-spin mr-2" />
      ) : leftIcon ? (
        <span className="mr-2">{leftIcon}</span>
      ) : null}

      {children}

      {rightIcon && !loading && (
        <span className="ml-2">{rightIcon}</span>
      )}
    </button>
  );
});

Button.displayName = 'Button';

export default Button;
