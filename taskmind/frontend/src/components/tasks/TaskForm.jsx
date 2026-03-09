/**
 * Formulaire de création/modification de tâche
 */

import { useState } from 'react';
import Button from '../ui/Button';

/**
 * Options de priorité
 */
const priorityOptions = [
  { value: 'haute', label: 'Haute', color: 'bg-red-100 text-red-700 border-red-200' },
  { value: 'moyenne', label: 'Moyenne', color: 'bg-orange-100 text-orange-700 border-orange-200' },
  { value: 'basse', label: 'Basse', color: 'bg-green-100 text-green-700 border-green-200' },
];

/**
 * Options de statut
 */
const statusOptions = [
  { value: 'à faire', label: 'À faire' },
  { value: 'en cours', label: 'En cours' },
  { value: 'terminé', label: 'Terminé' },
  { value: 'bloqué', label: 'Bloqué' },
];

/**
 * Composant TaskForm
 * @param {Object} props
 * @param {Object} props.task - Tâche à modifier (optionnel)
 * @param {function} props.onSubmit - Fonction de soumission
 * @param {function} props.onCancel - Fonction d'annulation
 * @param {boolean} props.isEditing - Mode édition
 */
const TaskForm = ({ task, onSubmit, onCancel, isEditing = false }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    title: task?.title || '',
    description: task?.description || '',
    priority: task?.priority || 'moyenne',
    status: task?.status || 'à faire',
    dueDate: task?.dueDate
      ? new Date(task.dueDate).toISOString().split('T')[0]
      : '',
    estimatedHours: task?.estimatedHours || 1,
    tags: task?.tags?.join(', ') || '',
  });

  // Validation
  const validate = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Le titre est obligatoire';
    } else if (formData.title.length > 200) {
      newErrors.title = 'Le titre ne peut pas dépasser 200 caractères';
    }

    if (formData.description.length > 1000) {
      newErrors.description = 'La description ne peut pas dépasser 1000 caractères';
    }

    if (formData.estimatedHours < 0.5 || formData.estimatedHours > 100) {
      newErrors.estimatedHours = 'La durée doit être entre 0.5 et 100 heures';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Gestion des changements
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  // Soumission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) return;

    setIsLoading(true);

    // Préparer les données
    const taskData = {
      title: formData.title.trim(),
      description: formData.description.trim(),
      priority: formData.priority,
      status: formData.status,
      dueDate: formData.dueDate || null,
      estimatedHours: parseFloat(formData.estimatedHours),
      tags: formData.tags
        ? formData.tags.split(',').map(t => t.trim()).filter(t => t)
        : [],
    };

    const result = await onSubmit(taskData);
    setIsLoading(false);

    if (!result.success && result.error) {
      setErrors({ submit: result.error });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Titre */}
      <div>
        <label htmlFor="title" className="label">
          Titre <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          className={`input ${errors.title ? 'input-error' : ''}`}
          placeholder="Ex: Réviser le chapitre 5"
        />
        {errors.title && (
          <p className="mt-1 text-sm text-red-500">{errors.title}</p>
        )}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className="label">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          rows={3}
          className={`input resize-none ${errors.description ? 'input-error' : ''}`}
          placeholder="Détails supplémentaires..."
        />
        {errors.description && (
          <p className="mt-1 text-sm text-red-500">{errors.description}</p>
        )}
      </div>

      {/* Priorité */}
      <div>
        <label className="label">Priorité</label>
        <div className="flex gap-2 mt-1">
          {priorityOptions.map(option => (
            <button
              key={option.value}
              type="button"
              onClick={() => setFormData(prev => ({ ...prev, priority: option.value }))}
              className={`
                flex-1 py-2 px-3 rounded-lg border text-sm font-medium transition-all
                ${formData.priority === option.value
                  ? option.color + ' border-current'
                  : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                }
              `}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Statut (uniquement en mode édition) */}
      {isEditing && (
        <div>
          <label htmlFor="status" className="label">
            Statut
          </label>
          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="input"
          >
            {statusOptions.map(option => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Échéance et durée */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="dueDate" className="label">
            Échéance
          </label>
          <input
            type="date"
            id="dueDate"
            name="dueDate"
            value={formData.dueDate}
            onChange={handleChange}
            className="input"
            min={new Date().toISOString().split('T')[0]}
          />
        </div>

        <div>
          <label htmlFor="estimatedHours" className="label">
            Durée estimée (h)
          </label>
          <input
            type="number"
            id="estimatedHours"
            name="estimatedHours"
            value={formData.estimatedHours}
            onChange={handleChange}
            className={`input ${errors.estimatedHours ? 'input-error' : ''}`}
            min="0.5"
            max="100"
            step="0.5"
          />
          {errors.estimatedHours && (
            <p className="mt-1 text-sm text-red-500">{errors.estimatedHours}</p>
          )}
        </div>
      </div>

      {/* Tags */}
      <div>
        <label htmlFor="tags" className="label">
          Tags <span className="text-gray-400 font-normal">(séparés par des virgules)</span>
        </label>
        <input
          type="text"
          id="tags"
          name="tags"
          value={formData.tags}
          onChange={handleChange}
          className="input"
          placeholder="Ex: cours, important, projet"
        />
      </div>

      {/* Erreur de soumission */}
      {errors.submit && (
        <p className="text-sm text-red-500 text-center">{errors.submit}</p>
      )}

      {/* Boutons d'action */}
      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Annuler
        </Button>
        <Button type="submit" loading={isLoading}>
          {isEditing ? 'Enregistrer' : 'Créer'}
        </Button>
      </div>
    </form>
  );
};

export default TaskForm;
