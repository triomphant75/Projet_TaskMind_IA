/**
 * Page des paramètres
 * Gestion du profil, préférences et compte
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, User, Lock, Trash2, Save } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Button from '../components/ui/Button';
import { ConfirmModal } from '../components/ui/Modal';
import { useAuth } from '../hooks/useAuth';

/**
 * Options de profil
 */
const profileOptions = [
  { value: 'student', label: 'Étudiant' },
  { value: 'developer', label: 'Développeur' },
  { value: 'pm', label: 'Chef de projet' },
  { value: 'manager', label: 'Manager' },
];

/**
 * Options de style de planning
 */
const planningStyles = [
  { value: 'intensive', label: 'Intensif', description: 'Journées bien remplies' },
  { value: 'balanced', label: 'Équilibré', description: 'Mix travail/pauses' },
  { value: 'flexible', label: 'Flexible', description: 'Plus de marge' },
];

/**
 * Jours de la semaine
 */
const weekDays = [
  { value: 'lundi', label: 'Lun' },
  { value: 'mardi', label: 'Mar' },
  { value: 'mercredi', label: 'Mer' },
  { value: 'jeudi', label: 'Jeu' },
  { value: 'vendredi', label: 'Ven' },
  { value: 'samedi', label: 'Sam' },
  { value: 'dimanche', label: 'Dim' },
];

/**
 * Page SettingsPage
 */
const SettingsPage = () => {
  const navigate = useNavigate();
  const { user, updateProfile, changePassword, deleteAccount } = useAuth();

  const [activeTab, setActiveTab] = useState('profile');
  const [isLoading, setIsLoading] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // États du formulaire profil
  const [profileData, setProfileData] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    profile: user?.profile || 'student',
  });

  // États des préférences
  const [preferences, setPreferences] = useState({
    hoursPerDay: user?.preferences?.hoursPerDay || 8,
    workDays: user?.preferences?.workDays || ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'],
    planningStyle: user?.preferences?.planningStyle || 'balanced',
  });

  // États du formulaire mot de passe
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [deletePassword, setDeletePassword] = useState('');

  // Gérer la mise à jour du profil
  const handleUpdateProfile = async () => {
    setIsLoading(true);
    await updateProfile({ ...profileData, preferences });
    setIsLoading(false);
  };

  // Gérer le changement de mot de passe
  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      return;
    }
    setIsLoading(true);
    const result = await changePassword(passwordData.currentPassword, passwordData.newPassword);
    if (result.success) {
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    }
    setIsLoading(false);
  };

  // Gérer la suppression du compte
  const handleDeleteAccount = async () => {
    setIsLoading(true);
    await deleteAccount(deletePassword);
    setIsLoading(false);
  };

  // Toggle jour de travail
  const toggleWorkDay = (day) => {
    setPreferences(prev => ({
      ...prev,
      workDays: prev.workDays.includes(day)
        ? prev.workDays.filter(d => d !== day)
        : [...prev.workDays, day],
    }));
  };

  return (
    <div className="min-h-screen bg-surface">
      <Navbar />

      <main className="max-w-4xl mx-auto p-4">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate('/')}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Paramètres</h1>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Navigation latérale */}
          <div className="md:col-span-1">
            <nav className="bg-white rounded-xl shadow-card p-2">
              <button
                onClick={() => setActiveTab('profile')}
                className={`w-full flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'profile'
                    ? 'bg-primary text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <User className="w-4 h-4 mr-3" />
                Profil
              </button>
              <button
                onClick={() => setActiveTab('security')}
                className={`w-full flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'security'
                    ? 'bg-primary text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Lock className="w-4 h-4 mr-3" />
                Sécurité
              </button>
              <button
                onClick={() => setActiveTab('danger')}
                className={`w-full flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                  activeTab === 'danger'
                    ? 'bg-red-500 text-white'
                    : 'text-red-600 hover:bg-red-50'
                }`}
              >
                <Trash2 className="w-4 h-4 mr-3" />
                Zone de danger
              </button>
            </nav>
          </div>

          {/* Contenu */}
          <div className="md:col-span-3">
            {/* Tab Profil */}
            {activeTab === 'profile' && (
              <div className="bg-white rounded-xl shadow-card p-6 space-y-6">
                <h2 className="text-lg font-semibold text-gray-900">
                  Informations personnelles
                </h2>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Prénom</label>
                    <input
                      type="text"
                      value={profileData.firstName}
                      onChange={(e) => setProfileData(prev => ({ ...prev, firstName: e.target.value }))}
                      className="input"
                    />
                  </div>
                  <div>
                    <label className="label">Nom</label>
                    <input
                      type="text"
                      value={profileData.lastName}
                      onChange={(e) => setProfileData(prev => ({ ...prev, lastName: e.target.value }))}
                      className="input"
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Email</label>
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) => setProfileData(prev => ({ ...prev, email: e.target.value }))}
                    className="input"
                  />
                </div>

                <div>
                  <label className="label">Profil</label>
                  <select
                    value={profileData.profile}
                    onChange={(e) => setProfileData(prev => ({ ...prev, profile: e.target.value }))}
                    className="input"
                  >
                    {profileOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <hr />

                <h2 className="text-lg font-semibold text-gray-900">
                  Préférences de planning
                </h2>

                <div>
                  <label className="label">Heures de travail par jour</label>
                  <input
                    type="number"
                    value={preferences.hoursPerDay}
                    onChange={(e) => setPreferences(prev => ({ ...prev, hoursPerDay: parseInt(e.target.value) }))}
                    min="1"
                    max="16"
                    className="input w-24"
                  />
                </div>

                <div>
                  <label className="label">Jours de travail</label>
                  <div className="flex gap-2 mt-2">
                    {weekDays.map(day => (
                      <button
                        key={day.value}
                        type="button"
                        onClick={() => toggleWorkDay(day.value)}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          preferences.workDays.includes(day.value)
                            ? 'bg-primary text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {day.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="label">Style de planning</label>
                  <div className="grid grid-cols-3 gap-3 mt-2">
                    {planningStyles.map(style => (
                      <button
                        key={style.value}
                        type="button"
                        onClick={() => setPreferences(prev => ({ ...prev, planningStyle: style.value }))}
                        className={`p-3 rounded-lg border-2 text-left transition-colors ${
                          preferences.planningStyle === style.value
                            ? 'border-primary bg-primary/5'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="font-medium text-sm">{style.label}</div>
                        <div className="text-xs text-gray-500">{style.description}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <Button onClick={handleUpdateProfile} loading={isLoading} leftIcon={<Save className="w-4 h-4" />}>
                    Enregistrer
                  </Button>
                </div>
              </div>
            )}

            {/* Tab Sécurité */}
            {activeTab === 'security' && (
              <div className="bg-white rounded-xl shadow-card p-6 space-y-6">
                <h2 className="text-lg font-semibold text-gray-900">
                  Changer le mot de passe
                </h2>

                <div>
                  <label className="label">Mot de passe actuel</label>
                  <input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, currentPassword: e.target.value }))}
                    className="input"
                  />
                </div>

                <div>
                  <label className="label">Nouveau mot de passe</label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                    className="input"
                  />
                </div>

                <div>
                  <label className="label">Confirmer le nouveau mot de passe</label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                    className="input"
                  />
                </div>

                <div className="flex justify-end pt-4">
                  <Button
                    onClick={handleChangePassword}
                    loading={isLoading}
                    disabled={!passwordData.currentPassword || !passwordData.newPassword || passwordData.newPassword !== passwordData.confirmPassword}
                  >
                    Changer le mot de passe
                  </Button>
                </div>
              </div>
            )}

            {/* Tab Danger */}
            {activeTab === 'danger' && (
              <div className="bg-white rounded-xl shadow-card p-6 border-2 border-red-200">
                <h2 className="text-lg font-semibold text-red-600 mb-4">
                  Supprimer mon compte
                </h2>
                <p className="text-gray-600 mb-6">
                  Cette action est irréversible. Toutes vos données (tâches, conversations, préférences) seront supprimées définitivement.
                </p>

                <Button
                  variant="danger"
                  onClick={() => setShowDeleteModal(true)}
                  leftIcon={<Trash2 className="w-4 h-4" />}
                >
                  Supprimer mon compte
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Modal de confirmation de suppression */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteAccount}
        title="Supprimer définitivement le compte"
        message={
          <div className="space-y-4">
            <p>
              Entrez votre mot de passe pour confirmer la suppression de votre compte.
            </p>
            <input
              type="password"
              placeholder="Votre mot de passe"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              className="input"
            />
          </div>
        }
        confirmText="Supprimer définitivement"
        loading={isLoading}
      />
    </div>
  );
};

export default SettingsPage;
