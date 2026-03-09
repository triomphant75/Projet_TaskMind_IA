/**
 * Modèle Mongoose pour l'historique des conversations
 * Stocke les échanges entre l'utilisateur et l'IA TaskMind
 */

import mongoose from 'mongoose';

// ==============================================
// SCHÉMA MESSAGE (sous-document)
// ==============================================

const messageSchema = new mongoose.Schema({
  // Rôle de l'émetteur du message
  role: {
    type: String,
    enum: {
      values: ['user', 'assistant'],
      message: 'Le rôle doit être: user ou assistant'
    },
    required: [true, 'Le rôle est obligatoire']
  },

  // Contenu du message
  content: {
    type: String,
    required: [true, 'Le contenu du message est obligatoire'],
    maxlength: [10000, 'Le message ne peut pas dépasser 10000 caractères']
  },

  // Horodatage du message
  timestamp: {
    type: Date,
    default: Date.now
  }
}, {
  _id: false // Pas besoin d'ID pour les sous-documents
});

// ==============================================
// SCHÉMA CONVERSATION
// ==============================================

const conversationSchema = new mongoose.Schema({
  // Référence vers l'utilisateur (une conversation par utilisateur)
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'L\'identifiant utilisateur est obligatoire'],
    unique: true, // Un utilisateur = une conversation
    index: true
  },

  // Historique des messages
  messages: {
    type: [messageSchema],
    default: []
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// ==============================================
// VIRTUALS
// ==============================================

/**
 * Compte le nombre de messages dans la conversation
 */
conversationSchema.virtual('messageCount').get(function() {
  return this.messages.length;
});

/**
 * Récupère le dernier message
 */
conversationSchema.virtual('lastMessage').get(function() {
  if (this.messages.length === 0) return null;
  return this.messages[this.messages.length - 1];
});

// ==============================================
// MÉTHODES D'INSTANCE
// ==============================================

/**
 * Ajoute un message à la conversation
 * @param {string} role - 'user' ou 'assistant'
 * @param {string} content - Contenu du message
 * @returns {Promise<Conversation>}
 */
conversationSchema.methods.addMessage = async function(role, content) {
  this.messages.push({
    role,
    content,
    timestamp: new Date()
  });
  return await this.save();
};

/**
 * Récupère les N derniers messages pour le contexte
 * @param {number} limit - Nombre de messages à récupérer (défaut: 10)
 * @returns {Array} - Tableau de messages {role, content}
 */
conversationSchema.methods.getRecentMessages = function(limit = 10) {
  const recentMessages = this.messages.slice(-limit);
  return recentMessages.map(msg => ({
    role: msg.role,
    content: msg.content
  }));
};

/**
 * Vide l'historique de la conversation
 * @returns {Promise<Conversation>}
 */
conversationSchema.methods.clearHistory = async function() {
  this.messages = [];
  return await this.save();
};

// ==============================================
// MÉTHODES STATIQUES
// ==============================================

/**
 * Récupère ou crée une conversation pour un utilisateur
 * @param {string} userId - ID de l'utilisateur
 * @returns {Promise<Conversation>}
 */
conversationSchema.statics.findOrCreate = async function(userId) {
  let conversation = await this.findOne({ userId });

  if (!conversation) {
    conversation = await this.create({ userId, messages: [] });
  }

  return conversation;
};

/**
 * Récupère la conversation d'un utilisateur
 * @param {string} userId - ID de l'utilisateur
 * @returns {Promise<Conversation|null>}
 */
conversationSchema.statics.findByUser = function(userId) {
  return this.findOne({ userId });
};

/**
 * Supprime la conversation d'un utilisateur
 * @param {string} userId - ID de l'utilisateur
 * @returns {Promise<Object>}
 */
conversationSchema.statics.deleteByUser = function(userId) {
  return this.deleteOne({ userId });
};

/**
 * Ajoute un échange complet (message user + réponse assistant)
 * @param {string} userId - ID de l'utilisateur
 * @param {string} userMessage - Message de l'utilisateur
 * @param {string} assistantMessage - Réponse de l'assistant
 * @returns {Promise<Conversation>}
 */
conversationSchema.statics.addExchange = async function(userId, userMessage, assistantMessage) {
  const conversation = await this.findOrCreate(userId);

  conversation.messages.push({
    role: 'user',
    content: userMessage,
    timestamp: new Date()
  });

  conversation.messages.push({
    role: 'assistant',
    content: assistantMessage,
    timestamp: new Date()
  });

  return await conversation.save();
};

// ==============================================
// EXPORT DU MODÈLE
// ==============================================

const Conversation = mongoose.model('Conversation', conversationSchema);

export default Conversation;
