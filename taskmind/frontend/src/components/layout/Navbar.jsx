/**
 * Barre de navigation principale
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Settings, LogOut, User, ChevronDown, Brain } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

/**
 * Composant Navbar
 */
const Navbar = () => {
  const { user, logout, userFullName, userInitials } = useAuth();
  const [showDropdown, setShowDropdown] = useState(false);

  // Labels de profil
  const profileLabels = {
    student: 'Étudiant',
    developer: 'Développeur',
    pm: 'Chef de projet',
    manager: 'Manager',
  };

  return (
    <nav className="bg-white border-b shadow-sm">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-primary-light rounded-xl flex items-center justify-center">
              <Brain className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-primary">
              TaskMind
            </span>
          </Link>

          {/* Menu utilisateur */}
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {/* Avatar */}
              <div className="w-9 h-9 bg-primary rounded-full flex items-center justify-center">
                <span className="text-white font-medium text-sm">
                  {userInitials}
                </span>
              </div>

              {/* Nom et profil */}
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-gray-900">
                  {userFullName}
                </p>
                <p className="text-xs text-gray-500">
                  {profileLabels[user?.profile] || 'Utilisateur'}
                </p>
              </div>

              <ChevronDown className="w-4 h-4 text-gray-400" />
            </button>

            {/* Dropdown */}
            {showDropdown && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowDropdown(false)}
                />
                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border py-2 z-20 animate-scaleIn">
                  {/* Info utilisateur (mobile) */}
                  <div className="md:hidden px-4 py-2 border-b">
                    <p className="font-medium text-gray-900">{userFullName}</p>
                    <p className="text-sm text-gray-500">{user?.email}</p>
                  </div>

                  {/* Liens */}
                  <Link
                    to="/settings"
                    onClick={() => setShowDropdown(false)}
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    <Settings className="w-4 h-4 mr-3 text-gray-400" />
                    Paramètres
                  </Link>

                  <Link
                    to="/settings"
                    onClick={() => setShowDropdown(false)}
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    <User className="w-4 h-4 mr-3 text-gray-400" />
                    Mon profil
                  </Link>

                  <hr className="my-2" />

                  <button
                    onClick={() => {
                      setShowDropdown(false);
                      logout();
                    }}
                    className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="w-4 h-4 mr-3" />
                    Déconnexion
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
