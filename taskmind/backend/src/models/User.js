/**
 * Modèle Mongoose pour les utilisateurs
 * Gère les informations d'authentification et les préférences
 */

import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

// ==============================================
// SCHÉMA UTILISATEUR
// ==============================================

const userSchema = new mongoose.Schema({
  // Prénom de l'utilisateur
  firstName: {
    type: String,
    required: [true, 'Le prénom est obligatoire'],
    trim: true,
    maxlength: [50, 'Le prénom ne peut pas dépasser 50 caractères']
  },

  // Nom de famille
  lastName: {
    type: String,
    required: [true, 'Le nom est obligatoire'],
    trim: true,
    maxlength: [50, 'Le nom ne peut pas dépasser 50 caractères']
  },

  // Email (unique, utilisé pour la connexion)
  email: {
    type: String,
    required: [true, 'L\'email est obligatoire'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
      'Veuillez fournir un email valide'
    ]
  },

  // Hash du mot de passe (jamais le mot de passe en clair)
  passwordHash: {
    type: String,
    required: [true, 'Le mot de passe est obligatoire'],
    minlength: [60, 'Hash de mot de passe invalide'] // bcrypt génère un hash de 60 caractères
  },

  // Profil de l'utilisateur (influence le comportement de l'IA)
  profile: {
    type: String,
    enum: {
      values: ['student', 'developer', 'pm', 'manager'],
      message: 'Le profil doit être: student, developer, pm ou manager'
    },
    default: 'student'
  },

  // Préférences de planification
  preferences: {
    // Nombre d'heures de travail par jour
    hoursPerDay: {
      type: Number,
      default: 8,
      min: [1, 'Minimum 1 heure par jour'],
      max: [16, 'Maximum 16 heures par jour']
    },

    // Jours de travail
    workDays: {
      type: [String],
      default: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'],
      validate: {
        validator: function(days) {
          const validDays = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
          return days.every(day => validDays.includes(day));
        },
        message: 'Les jours doivent être: lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche'
      }
    },

    // Style de planification
    planningStyle: {
      type: String,
      enum: {
        values: ['intensive', 'balanced', 'flexible'],
        message: 'Le style doit être: intensive, balanced ou flexible'
      },
      default: 'balanced'
    }
  }
}, {
  // Options du schéma
  timestamps: true, // Ajoute createdAt et updatedAt automatiquement
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// ==============================================
// INDEX
// ==============================================

// Index unique sur l'email pour les recherches rapides
userSchema.index({ email: 1 });

// ==============================================
// VIRTUALS
// ==============================================

// Nom complet calculé
userSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`;
});

// ==============================================
// MÉTHODES D'INSTANCE
// ==============================================

/**
 * Compare un mot de passe en clair avec le hash stocké
 * @param {string} candidatePassword - Mot de passe à vérifier
 * @returns {Promise<boolean>} - true si le mot de passe correspond
 */
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.passwordHash);
  } catch (error) {
    throw new Error('Erreur lors de la comparaison des mots de passe');
  }
};

/**
 * Surcharge de toJSON pour ne jamais exposer le hash du mot de passe
 * @returns {Object} - Objet utilisateur sans le mot de passe
 */
userSchema.methods.toJSON = function() {
  const obj = this.toObject();
  delete obj.passwordHash;
  delete obj.__v;
  return obj;
};

// ==============================================
// MÉTHODES STATIQUES
// ==============================================

/**
 * Recherche un utilisateur par email
 * @param {string} email - Email à rechercher
 * @returns {Promise<User|null>}
 */
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase().trim() });
};

/**
 * Hash un mot de passe
 * @param {string} password - Mot de passe en clair
 * @returns {Promise<string>} - Hash du mot de passe
 */
userSchema.statics.hashPassword = async function(password) {
  const saltRounds = 12; // Coût computationnel du hachage
  return await bcrypt.hash(password, saltRounds);
};

// ==============================================
// HOOKS (MIDDLEWARE)
// ==============================================

// Avant la sauvegarde, s'assurer que l'email est en minuscules
userSchema.pre('save', function(next) {
  if (this.isModified('email')) {
    this.email = this.email.toLowerCase().trim();
  }
  next();
});

// ==============================================
// EXPORT DU MODÈLE
// ==============================================

const User = mongoose.model('User', userSchema);

export default User;
