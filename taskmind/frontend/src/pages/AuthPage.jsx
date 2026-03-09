/**
 * Page d'authentification
 * Connexion et inscription
 */

import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Brain } from 'lucide-react';
import LoginForm from '../components/auth/LoginForm';
import RegisterForm from '../components/auth/RegisterForm';
import { useAuth } from '../hooks/useAuth';
import { FullScreenSpinner } from '../components/ui/Spinner';

/**
 * Page AuthPage
 */
const AuthPage = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);

  // Afficher un spinner pendant le chargement
  if (isLoading) {
    return <FullScreenSpinner message="Chargement..." />;
  }

  // Rediriger si déjà connecté
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #0F2035 0%, #1E3A5F 40%, #142847 70%, #0a1628 100%)' }}
    >
      {/* Décorations visuelles en arrière-plan */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Cercle flou accent top-right */}
        <div
          className="absolute -top-32 -right-32 w-96 h-96 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #4ECDC4 0%, transparent 70%)', filter: 'blur(40px)' }}
        />
        {/* Cercle flou primaire bottom-left */}
        <div
          className="absolute -bottom-32 -left-32 w-80 h-80 rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #2E75B6 0%, transparent 70%)', filter: 'blur(50px)' }}
        />
        {/* Cercle flou central subtil */}
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-5"
          style={{ background: 'radial-gradient(circle, #4ECDC4 0%, transparent 60%)', filter: 'blur(60px)' }}
        />
        {/* Lignes décoratives */}
        <div className="absolute top-0 left-0 w-full h-full"
          style={{
            backgroundImage: `radial-gradient(circle at 25% 25%, rgba(78,205,196,0.05) 0%, transparent 50%),
                              radial-gradient(circle at 75% 75%, rgba(46,117,182,0.08) 0%, transparent 50%)`,
          }}
        />
      </div>

      {/* Card d'authentification */}
      <div className="w-full max-w-md relative z-10">
        {/* Logo et titre */}
        <div className="text-center mb-8">
          {/* Logo avec glassmorphism */}
          <div
            className="inline-flex items-center justify-center w-20 h-20 rounded-2xl mb-5"
            style={{
              background: 'linear-gradient(135deg, rgba(78,205,196,0.3) 0%, rgba(46,117,182,0.2) 100%)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255,255,255,0.15)',
              boxShadow: '0 0 30px rgba(78, 205, 196, 0.25)',
            }}
          >
            <Brain className="w-11 h-11 text-accent" />
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight">
            TaskMind
          </h1>
          <p className="text-white/60 mt-2 text-sm">
            Gestion de tâches intelligente propulsée par l'IA
          </p>
        </div>

        {/* Card formulaire avec glassmorphism léger */}
        <div
          className="rounded-2xl p-8 animate-scaleIn"
          style={{
            background: 'rgba(255, 255, 255, 0.97)',
            backdropFilter: 'blur(20px)',
            boxShadow: '0 25px 60px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255,255,255,0.1)',
          }}
        >
          {/* Toggle Login/Register */}
          <div className="flex bg-gray-100 rounded-xl p-1 mb-6">
            <button
              onClick={() => setIsLogin(true)}
              className={`
                flex-1 py-2.5 rounded-lg text-sm font-medium transition-all
                ${isLogin
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
                }
              `}
            >
              Connexion
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`
                flex-1 py-2.5 rounded-lg text-sm font-medium transition-all
                ${!isLogin
                  ? 'bg-white text-primary shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
                }
              `}
            >
              Inscription
            </button>
          </div>

          {/* Formulaires */}
          {isLogin ? (
            <LoginForm onSwitchToRegister={() => setIsLogin(false)} />
          ) : (
            <RegisterForm onSwitchToLogin={() => setIsLogin(true)} />
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-white/35 text-xs mt-6">
          Projet Master 2 MIAGE ACSI - Université de Lorraine
        </p>
      </div>
    </div>
  );
};

export default AuthPage;
