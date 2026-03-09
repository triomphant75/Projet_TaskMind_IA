/**
 * Page principale - Dashboard
 * Layout sidebar sombre + 3 colonnes : Tâches | Chat IA | Planning
 */

import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, CheckSquare, MessageSquare, Calendar, Settings, Brain, LogOut } from 'lucide-react';
import TaskList from '../components/tasks/TaskList';
import ChatPanel from '../components/chat/ChatPanel';
import PlanningPanel from '../components/planning/PlanningPanel';
import { useTasks } from '../hooks/useTasks';
import { useAuth } from '../hooks/useAuth';

/**
 * Sidebar verticale sombre avec icônes de navigation
 */
const Sidebar = () => {
  const location = useLocation();
  const { logout, userInitials, userFullName } = useAuth();

  const navItems = [
    { icon: Home, label: 'Tableau de bord', path: '/' },
    { icon: CheckSquare, label: 'Tâches', path: '/tasks' },
    { icon: Calendar, label: 'Planning', path: '/planning' },
    { icon: Settings, label: 'Paramètres', path: '/settings' },
  ];

  return (
    <aside className="sidebar-dark flex-shrink-0 w-16 flex flex-col items-center py-4 gap-2 z-20">
      {/* Logo Brain en haut */}
      <div className="mb-4 flex items-center justify-center">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #4ECDC4 0%, #2E75B6 100%)' }}>
          <Brain className="w-5 h-5 text-white" />
        </div>
      </div>

      {/* Séparateur */}
      <div className="w-8 h-px bg-white/10 mb-2" />

      {/* Icônes de navigation */}
      <nav className="flex flex-col items-center gap-1 flex-1">
        {navItems.map(({ icon: Icon, label, path }) => {
          const isActive = location.pathname === path;
          return (
            <Link
              key={path}
              to={path}
              className={`sidebar-nav-btn group ${isActive ? 'active' : ''}`}
              title={label}
            >
              <Icon className="w-5 h-5" />
              <span className="sidebar-tooltip">{label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Avatar utilisateur + logout en bas */}
      <div className="flex flex-col items-center gap-2 mt-auto">
        {/* Séparateur */}
        <div className="w-8 h-px bg-white/10 mb-1" />

        {/* Avatar avec initiales */}
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white cursor-default"
          style={{ background: 'linear-gradient(135deg, #4ECDC4 0%, #1E3A5F 100%)' }}
          title={userFullName}
        >
          {userInitials || '?'}
        </div>

        {/* Bouton logout */}
        <button
          onClick={logout}
          className="sidebar-nav-btn group"
          title="Déconnexion"
        >
          <LogOut className="w-4 h-4" />
          <span className="sidebar-tooltip">Déconnexion</span>
        </button>
      </div>
    </aside>
  );
};

/**
 * Page DashboardPage
 */
const DashboardPage = () => {
  const { fetchTasks } = useTasks();

  // Charger les tâches au montage
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return (
    <div className="min-h-screen bg-surface flex flex-row overflow-hidden">
      {/* Sidebar verticale sombre */}
      <Sidebar />

      {/* Contenu principal - Layout 3 colonnes */}
      <main className="flex-1 p-4 overflow-hidden">
        <div className="h-full">
          {/* Grille responsive */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full">
            {/* Colonne 1: Liste des tâches (25% sur desktop) */}
            <div className="lg:col-span-3 h-[calc(100vh-2rem)] overflow-hidden">
              <TaskList />
            </div>

            {/* Colonne 2: Chat IA (45% sur desktop) */}
            <div className="lg:col-span-5 h-[calc(100vh-2rem)] overflow-hidden">
              <ChatPanel />
            </div>

            {/* Colonne 3: Planning (30% sur desktop) */}
            <div className="lg:col-span-4 h-[calc(100vh-2rem)] overflow-hidden">
              <PlanningPanel />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
