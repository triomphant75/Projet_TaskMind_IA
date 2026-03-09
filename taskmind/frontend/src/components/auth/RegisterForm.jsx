/**
 * Formulaire d'inscription
 */

import { useState } from 'react';
import { User, Mail, Lock, Eye, EyeOff, GraduationCap, Code, ClipboardList, Briefcase } from 'lucide-react';
import Button from '../ui/Button';
import { useAuth } from '../../hooks/useAuth';

// Profils disponibles avec leurs icônes
const profiles = [
  { value: 'student', label: 'Étudiant', icon: GraduationCap, description: 'Projets académiques et révisions' },
  { value: 'developer', label: 'Développeur', icon: Code, description: 'Sprints, bugs et features' },
  { value: 'pm', label: 'Chef de projet', icon: ClipboardList, description: 'Jalons et livrables' },
  { value: 'manager', label: 'Manager', icon: Briefcase, description: 'Vision stratégique' },
];

/**
 * Composant RegisterForm
 * @param {Object} props
 * @param {function} props.onSwitchToLogin - Fonction pour basculer vers la connexion
 */
const RegisterForm = ({ onSwitchToLogin }) => {
  const { register } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    profile: 'student',
  });

  // Validation du formulaire
  const validate = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'Le prénom est obligatoire';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Le nom est obligatoire';
    }

    if (!formData.email) {
      newErrors.email = 'L\'email est obligatoire';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Format d\'email invalide';
    }

    if (!formData.password) {
      newErrors.password = 'Le mot de passe est obligatoire';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Le mot de passe doit contenir au moins 8 caractères';
    } else if (!/[a-z]/.test(formData.password)) {
      newErrors.password = 'Le mot de passe doit contenir au moins une minuscule';
    } else if (!/[A-Z]/.test(formData.password)) {
      newErrors.password = 'Le mot de passe doit contenir au moins une majuscule';
    } else if (!/[0-9]/.test(formData.password)) {
      newErrors.password = 'Le mot de passe doit contenir au moins un chiffre';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Gestion des changements de champs
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    // Effacer l'erreur du champ modifié
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Soumission du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setIsLoading(true);
    const { confirmPassword, ...registerData } = formData;
    await register(registerData);
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Nom et Prénom */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="firstName" className="label">
            Prénom
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              id="firstName"
              name="firstName"
              value={formData.firstName}
              onChange={handleChange}
              className={`input pl-10 ${errors.firstName ? 'input-error' : ''}`}
              placeholder="Jean"
            />
          </div>
          {errors.firstName && (
            <p className="mt-1 text-sm text-red-500">{errors.firstName}</p>
          )}
        </div>

        <div>
          <label htmlFor="lastName" className="label">
            Nom
          </label>
          <input
            type="text"
            id="lastName"
            name="lastName"
            value={formData.lastName}
            onChange={handleChange}
            className={`input ${errors.lastName ? 'input-error' : ''}`}
            placeholder="Dupont"
          />
          {errors.lastName && (
            <p className="mt-1 text-sm text-red-500">{errors.lastName}</p>
          )}
        </div>
      </div>

      {/* Email */}
      <div>
        <label htmlFor="email" className="label">
          Email
        </label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={`input pl-10 ${errors.email ? 'input-error' : ''}`}
            placeholder="votre@email.com"
            autoComplete="email"
          />
        </div>
        {errors.email && (
          <p className="mt-1 text-sm text-red-500">{errors.email}</p>
        )}
      </div>

      {/* Mot de passe */}
      <div>
        <label htmlFor="password" className="label">
          Mot de passe
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type={showPassword ? 'text' : 'password'}
            id="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            className={`input pl-10 pr-10 ${errors.password ? 'input-error' : ''}`}
            placeholder="Min. 8 caractères"
            autoComplete="new-password"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            {showPassword ? (
              <EyeOff className="w-5 h-5" />
            ) : (
              <Eye className="w-5 h-5" />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="mt-1 text-sm text-red-500">{errors.password}</p>
        )}
      </div>

      {/* Confirmer mot de passe */}
      <div>
        <label htmlFor="confirmPassword" className="label">
          Confirmer le mot de passe
        </label>
        <div className="relative">
          <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type={showPassword ? 'text' : 'password'}
            id="confirmPassword"
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            className={`input pl-10 ${errors.confirmPassword ? 'input-error' : ''}`}
            placeholder="Confirmez votre mot de passe"
            autoComplete="new-password"
          />
        </div>
        {errors.confirmPassword && (
          <p className="mt-1 text-sm text-red-500">{errors.confirmPassword}</p>
        )}
      </div>

      {/* Sélection du profil */}
      <div>
        <label className="label">Votre profil</label>
        <div className="grid grid-cols-2 gap-3 mt-2">
          {profiles.map((profile) => {
            const Icon = profile.icon;
            const isSelected = formData.profile === profile.value;

            return (
              <button
                key={profile.value}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, profile: profile.value }))}
                className={`
                  flex items-center p-3 rounded-lg border-2 transition-all
                  ${isSelected
                    ? 'border-primary bg-primary/5 text-primary'
                    : 'border-gray-200 hover:border-gray-300 text-gray-600'
                  }
                `}
              >
                <Icon className="w-5 h-5 mr-2" />
                <div className="text-left">
                  <div className="font-medium text-sm">{profile.label}</div>
                  <div className="text-xs opacity-70">{profile.description}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bouton d'inscription */}
      <Button
        type="submit"
        fullWidth
        loading={isLoading}
        className="mt-6"
      >
        Créer mon compte
      </Button>

      {/* Lien vers la connexion */}
      <p className="text-center text-sm text-gray-600">
        Déjà inscrit ?{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-primary hover:text-primary-light font-medium"
        >
          Se connecter
        </button>
      </p>
    </form>
  );
};

export default RegisterForm;
