/**
 * TASKMIND - Serveur Express Principal
 * Point d'entrée de l'application backend
 */

// IMPORTANT: Charger les variables d'environnement EN PREMIER
import './config/env.js';

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';

// Import de la configuration de la base de données
import { connectDB } from './config/db.js';

// Import des routes
import authRoutes from './routes/auth.routes.js';
import taskRoutes from './routes/task.routes.js';
import chatRoutes from './routes/chat.routes.js';
import userRoutes from './routes/user.routes.js';

// Import des utilitaires de réponse
import { errorResponse } from './utils/response.utils.js';

// Initialisation de l'application Express
const app = express();
const PORT = process.env.PORT || 5000;

// ==============================================
// MIDDLEWARES GLOBAUX
// ==============================================

// Sécurité HTTP headers
app.use(helmet());

// Configuration CORS
const corsOptions = {
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true, // Autoriser les cookies
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};
app.use(cors(corsOptions));

// Parser JSON
app.use(express.json({ limit: '10kb' })); // Limite la taille des requêtes

// Parser URL-encoded
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Logging des requêtes (uniquement en développement)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ==============================================
// ROUTES API
// ==============================================

// Route de santé pour vérifier que le serveur fonctionne
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'TaskMind API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// Routes principales
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/user', userRoutes);

// ==============================================
// GESTION DES ERREURS
// ==============================================

// Route 404 pour les endpoints non trouvés
app.use((req, res) => {
  res.status(404).json(
    errorResponse('ROUTE_NOT_FOUND', `La route ${req.method} ${req.originalUrl} n'existe pas`)
  );
});

// Middleware de gestion des erreurs globales
app.use((err, req, res, next) => {
  console.error('Erreur serveur:', err);

  // Erreur de syntaxe JSON
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json(
      errorResponse('INVALID_JSON', 'Le corps de la requête contient un JSON invalide')
    );
  }

  // Erreur Mongoose - CastError (ObjectId invalide)
  if (err.name === 'CastError') {
    return res.status(400).json(
      errorResponse('INVALID_ID', 'L\'identifiant fourni est invalide')
    );
  }

  // Erreur Mongoose - Validation
  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map(e => e.message);
    return res.status(400).json(
      errorResponse('VALIDATION_ERROR', 'Erreur de validation', errors)
    );
  }

  // Erreur Mongoose - Duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(400).json(
      errorResponse('DUPLICATE_KEY', `La valeur du champ '${field}' existe déjà`)
    );
  }

  // Erreur par défaut
  const statusCode = err.statusCode || 500;
  const message = process.env.NODE_ENV === 'production'
    ? 'Une erreur interne est survenue'
    : err.message;

  res.status(statusCode).json(
    errorResponse('SERVER_ERROR', message)
  );
});

// ==============================================
// DÉMARRAGE DU SERVEUR
// ==============================================

const startServer = async () => {
  try {
    // Connexion à MongoDB
    await connectDB();

    // Démarrage du serveur Express
    app.listen(PORT, () => {
      console.log('='.repeat(50));
      console.log(`🚀 TaskMind API démarrée sur le port ${PORT}`);
      console.log(`📍 Environnement: ${process.env.NODE_ENV}`);
      console.log(`🔗 URL: http://localhost:${PORT}`);
      console.log(`🔗 Client: ${process.env.CLIENT_URL}`);
      console.log('='.repeat(50));
    });
  } catch (error) {
    console.error('❌ Erreur au démarrage du serveur:', error.message);
    process.exit(1);
  }
};

// Gestion des erreurs non capturées
process.on('unhandledRejection', (err) => {
  console.error('❌ Unhandled Rejection:', err.message);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  console.error('❌ Uncaught Exception:', err.message);
  process.exit(1);
});

// Démarrage
startServer();

export default app;
