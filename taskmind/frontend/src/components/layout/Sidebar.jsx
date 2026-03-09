/**
 * Sidebar (optionnelle, pour future extension)
 * Actuellement non utilisée dans le layout 3 colonnes
 */

import { Link, useLocation } from 'react-router-dom';
import { Home, CheckSquare, MessageSquare, Calendar, Settings } from 'lucide-react';

/**
 * Éléments de navigation
 */
const navItems = [
  { path: '/', label: 'Dashboard', icon: Home },
  { path: '/tasks', label: 'Tâches', icon: CheckSquare },
  { path: '/chat', label: 'Chat IA', icon: MessageSquare },
  { path: '/planning', label: 'Planning', icon: Calendar },
  { path: '/settings', label: 'Paramètres', icon: Settings },
];

/**
 * Composant Sidebar
 * @param {Object} props
 * @param {boolean} props.isOpen - État d'ouverture (mobile)
 * @param {function} props.onClose - Fonction de fermeture (mobile)
 */
const Sidebar = ({ isOpen = true, onClose }) => {
  const location = useLocation();

  return (
    <>
      {/* Overlay mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-50
          w-64 bg-white border-r
          transform transition-transform duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="flex flex-col h-full">
          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={`
                    flex items-center px-4 py-3 rounded-xl
                    transition-all duration-200
                    ${isActive
                      ? 'bg-primary text-white shadow-lg'
                      : 'text-gray-600 hover:bg-gray-100'
                    }
                  `}
                >
                  <Icon className={`w-5 h-5 mr-3 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                  <span className="font-medium">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className="px-4 py-4 border-t">
            <p className="text-xs text-gray-400 text-center">
              TaskMind v1.0
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
