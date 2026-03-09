/**
 * Page dédiée au planning
 */

import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, CheckSquare, Calendar, Settings, Brain, LogOut } from 'lucide-react';
import PlanningPanel from '../components/planning/PlanningPanel';
import { useTasks } from '../hooks/useTasks';
import { useAuth } from '../hooks/useAuth';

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
      <div className="mb-4 flex items-center justify-center">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #4ECDC4 0%, #2E75B6 100%)' }}>
          <Brain className="w-5 h-5 text-white" />
        </div>
      </div>
      <div className="w-8 h-px bg-white/10 mb-2" />
      <nav className="flex flex-col items-center gap-1 flex-1">
        {navItems.map(({ icon: Icon, label, path }) => {
          const isActive = location.pathname === path;
          return (
            <Link key={path} to={path} className={`sidebar-nav-btn group ${isActive ? 'active' : ''}`} title={label}>
              <Icon className="w-5 h-5" />
              <span className="sidebar-tooltip">{label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="flex flex-col items-center gap-2 mt-auto">
        <div className="w-8 h-px bg-white/10 mb-1" />
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white cursor-default"
          style={{ background: 'linear-gradient(135deg, #4ECDC4 0%, #1E3A5F 100%)' }}
          title={userFullName}
        >
          {userInitials || '?'}
        </div>
        <button onClick={logout} className="sidebar-nav-btn group" title="Déconnexion">
          <LogOut className="w-4 h-4" />
          <span className="sidebar-tooltip">Déconnexion</span>
        </button>
      </div>
    </aside>
  );
};

const PlanningPage = () => {
  const { fetchTasks } = useTasks();

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return (
    <div className="min-h-screen bg-surface flex flex-row overflow-hidden">
      <Sidebar />
      <main className="flex-1 p-6 overflow-auto">
        <div className="max-w-5xl mx-auto h-[calc(100vh-3rem)]">
          <PlanningPanel />
        </div>
      </main>
    </div>
  );
};

export default PlanningPage;
