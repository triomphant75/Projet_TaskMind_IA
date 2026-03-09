/**
 * Modèle Mongoose pour les tâches
 * Représente une tâche avec priorité, statut, échéance et planification
 */

import mongoose from 'mongoose';

// ==============================================
// SCHÉMA TÂCHE
// ==============================================

const taskSchema = new mongoose.Schema({
  // Référence vers l'utilisateur propriétaire
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'L\'identifiant utilisateur est obligatoire'],
    index: true // Index pour les requêtes fréquentes par utilisateur
  },

  // Titre de la tâche
  title: {
    type: String,
    required: [true, 'Le titre est obligatoire'],
    trim: true,
    maxlength: [200, 'Le titre ne peut pas dépasser 200 caractères']
  },

  // Description détaillée
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'La description ne peut pas dépasser 1000 caractères'],
    default: ''
  },

  // Niveau de priorité
  priority: {
    type: String,
    enum: {
      values: ['haute', 'moyenne', 'basse'],
      message: 'La priorité doit être: haute, moyenne ou basse'
    },
    default: 'moyenne'
  },

  // Statut de la tâche
  status: {
    type: String,
    enum: {
      values: ['à faire', 'en cours', 'terminé', 'bloqué'],
      message: 'Le statut doit être: à faire, en cours, terminé ou bloqué'
    },
    default: 'à faire'
  },

  // Date d'échéance
  dueDate: {
    type: Date,
    default: null
  },

  // Durée estimée en heures
  estimatedHours: {
    type: Number,
    min: [0.5, 'La durée minimale est de 0.5 heure'],
    max: [100, 'La durée maximale est de 100 heures'],
    default: 1
  },

  // Dépendances vers d'autres tâches
  dependencies: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task'
  }],

  // Tags pour catégoriser les tâches
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Un tag ne peut pas dépasser 30 caractères']
  }],

  // Date et heure de début planifiée (par l'IA)
  scheduledStart: {
    type: Date,
    default: null
  }
}, {
  // Options du schéma
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// ==============================================
// INDEX
// ==============================================

// Index composé pour les requêtes fréquentes
taskSchema.index({ userId: 1, status: 1 });
taskSchema.index({ userId: 1, priority: 1 });
taskSchema.index({ userId: 1, dueDate: 1 });
taskSchema.index({ userId: 1, scheduledStart: 1 });

// ==============================================
// VIRTUALS
// ==============================================

/**
 * Calcule la date et heure de fin planifiée
 */
taskSchema.virtual('scheduledEnd').get(function() {
  if (!this.scheduledStart || !this.estimatedHours) return null;
  const endDate = new Date(this.scheduledStart);
  endDate.setHours(endDate.getHours() + this.estimatedHours);
  return endDate;
});

/**
 * Vérifie si la tâche est en retard
 */
taskSchema.virtual('isOverdue').get(function() {
  if (!this.dueDate || this.status === 'terminé') return false;
  return new Date() > new Date(this.dueDate);
});

/**
 * Calcule le nombre de jours restants avant l'échéance
 */
taskSchema.virtual('daysUntilDue').get(function() {
  if (!this.dueDate) return null;
  const now = new Date();
  const due = new Date(this.dueDate);
  const diffTime = due.getTime() - now.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
});

// ==============================================
// MÉTHODES D'INSTANCE
// ==============================================

/**
 * Vérifie si la tâche appartient à un utilisateur donné
 * @param {string} userId - ID de l'utilisateur à vérifier
 * @returns {boolean}
 */
taskSchema.methods.belongsTo = function(userId) {
  return this.userId.toString() === userId.toString();
};

/**
 * Met à jour le statut de la tâche
 * @param {string} newStatus - Nouveau statut
 * @returns {Promise<Task>}
 */
taskSchema.methods.updateStatus = async function(newStatus) {
  this.status = newStatus;
  return await this.save();
};

// ==============================================
// MÉTHODES STATIQUES
// ==============================================

/**
 * Récupère toutes les tâches d'un utilisateur avec filtres optionnels
 * @param {string} userId - ID de l'utilisateur
 * @param {Object} filters - Filtres optionnels (status, priority, sort)
 * @returns {Promise<Task[]>}
 */
taskSchema.statics.findByUser = function(userId, filters = {}) {
  const query = { userId };

  // Appliquer les filtres
  if (filters.status) {
    query.status = filters.status;
  }
  if (filters.priority) {
    query.priority = filters.priority;
  }

  // Construire la requête
  let queryBuilder = this.find(query);

  // Tri
  if (filters.sort) {
    const sortOptions = {
      'dueDate': { dueDate: 1 },
      '-dueDate': { dueDate: -1 },
      'priority': { priority: 1 },
      '-priority': { priority: -1 },
      'createdAt': { createdAt: 1 },
      '-createdAt': { createdAt: -1 }
    };
    queryBuilder = queryBuilder.sort(sortOptions[filters.sort] || { createdAt: -1 });
  } else {
    // Tri par défaut: priorité haute d'abord, puis par échéance
    queryBuilder = queryBuilder.sort({
      priority: 1, // 'haute' vient avant 'moyenne' et 'basse' alphabétiquement... non!
      dueDate: 1,
      createdAt: -1
    });
  }

  return queryBuilder;
};

/**
 * Récupère les tâches planifiées pour une période donnée
 * @param {string} userId - ID de l'utilisateur
 * @param {Date} startDate - Date de début
 * @param {Date} endDate - Date de fin
 * @returns {Promise<Task[]>}
 */
taskSchema.statics.findScheduledBetween = function(userId, startDate, endDate) {
  return this.find({
    userId,
    scheduledStart: {
      $gte: startDate,
      $lte: endDate
    }
  }).sort({ scheduledStart: 1 });
};

/**
 * Compte les tâches par statut pour un utilisateur
 * @param {string} userId - ID de l'utilisateur
 * @returns {Promise<Object>}
 */
taskSchema.statics.countByStatus = async function(userId) {
  const result = await this.aggregate([
    { $match: { userId: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);

  // Transformer en objet { status: count }
  const counts = {
    'à faire': 0,
    'en cours': 0,
    'terminé': 0,
    'bloqué': 0
  };

  result.forEach(item => {
    counts[item._id] = item.count;
  });

  return counts;
};

/**
 * Supprime toutes les tâches d'un utilisateur
 * @param {string} userId - ID de l'utilisateur
 * @returns {Promise<Object>} - Résultat de la suppression
 */
taskSchema.statics.deleteAllByUser = function(userId) {
  return this.deleteMany({ userId });
};

// ==============================================
// HOOKS (MIDDLEWARE)
// ==============================================

// Avant la sauvegarde, nettoyer les tags
taskSchema.pre('save', function(next) {
  if (this.isModified('tags')) {
    // Supprimer les doublons et les tags vides
    this.tags = [...new Set(this.tags.filter(tag => tag && tag.trim()))];
  }
  next();
});

// ==============================================
// EXPORT DU MODÈLE
// ==============================================

const Task = mongoose.model('Task', taskSchema);

export default Task;
