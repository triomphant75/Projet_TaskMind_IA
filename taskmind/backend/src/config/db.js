/**
 * Configuration de la connexion MongoDB
 * Utilise Mongoose pour la gestion des modèles et requêtes
 */

import mongoose from 'mongoose';

/**
 * Établit la connexion à la base de données MongoDB
 * @returns {Promise<void>}
 */
export const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://localhost:27017/taskmind';

    // Options de connexion Mongoose
    const options = {
      // Mongoose 8 utilise le nouveau parser d'URL par défaut
      maxPoolSize: 10, // Nombre maximum de connexions dans le pool
      serverSelectionTimeoutMS: 5000, // Timeout pour la sélection du serveur
      socketTimeoutMS: 45000, // Timeout pour les opérations socket
    };

    // Connexion à MongoDB
    const conn = await mongoose.connect(mongoURI, options);

    console.log(`✅ MongoDB connecté: ${conn.connection.host}`);
    console.log(`📦 Base de données: ${conn.connection.name}`);

    // Gestion des événements de connexion
    mongoose.connection.on('error', (err) => {
      console.error('❌ Erreur MongoDB:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️ MongoDB déconnecté');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconnecté');
    });

    // Fermeture propre de la connexion lors de l'arrêt de l'application
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('🔌 Connexion MongoDB fermée suite à l\'arrêt de l\'application');
      process.exit(0);
    });

  } catch (error) {
    console.error('❌ Erreur de connexion MongoDB:', error.message);
    throw error;
  }
};

/**
 * Ferme la connexion à la base de données
 * Utile pour les tests
 * @returns {Promise<void>}
 */
export const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    console.log('🔌 Connexion MongoDB fermée');
  } catch (error) {
    console.error('❌ Erreur lors de la fermeture de MongoDB:', error.message);
    throw error;
  }
};

export default { connectDB, disconnectDB };
