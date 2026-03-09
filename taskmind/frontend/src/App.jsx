/**
 * Composant principal de l'application
 * Configuration du routage et des providers
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuthContext } from './context/AuthContext';
import { TaskProvider } from './context/TaskContext';
import { FullScreenSpinner } from './components/ui/Spinner';

// Pages
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import TasksPage from './pages/TasksPage';
import PlanningPage from './pages/PlanningPage';
import SettingsPage from './pages/SettingsPage';

/**
 * Route protégée - redirige vers /auth si non connecté
 */
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuthContext();

  if (isLoading) {
    return <FullScreenSpinner message="Chargement..." />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  return children;
};

/**
 * Routes de l'application
 */
const AppRoutes = () => {
  return (
    <Routes>
      {/* Route publique - Authentification */}
      <Route path="/auth" element={<AuthPage />} />

      {/* Routes protégées */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <TaskProvider>
              <DashboardPage />
            </TaskProvider>
          </ProtectedRoute>
        }
      />

      <Route
        path="/tasks"
        element={
          <ProtectedRoute>
            <TaskProvider>
              <TasksPage />
            </TaskProvider>
          </ProtectedRoute>
        }
      />

      <Route
        path="/planning"
        element={
          <ProtectedRoute>
            <TaskProvider>
              <PlanningPage />
            </TaskProvider>
          </ProtectedRoute>
        }
      />

      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <SettingsPage />
          </ProtectedRoute>
        }
      />

      {/* Redirection par défaut */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

/**
 * Composant App principal
 */
const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        {/* Notifications toast */}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#fff',
              color: '#1A1A2E',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
              borderRadius: '12px',
              padding: '16px',
            },
            success: {
              iconTheme: {
                primary: '#22C55E',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#EF4444',
                secondary: '#fff',
              },
            },
          }}
        />

        {/* Routes */}
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
