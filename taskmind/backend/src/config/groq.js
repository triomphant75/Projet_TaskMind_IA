/**
 * Configuration du client Groq
 * Alternative gratuite à Claude pour les fonctionnalités IA
 */

import Groq from 'groq-sdk';

// Vérification de la présence de la clé API
if (!process.env.GROQ_API_KEY) {
  console.warn('⚠️ GROQ_API_KEY non définie. Les fonctionnalités IA seront désactivées.');
}

/**
 * Instance du client Groq
 */
const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

/**
 * Modèle Groq à utiliser
 * Options: llama-3.3-70b-versatile, llama-3.1-8b-instant, mixtral-8x7b-32768
 */
export const GROQ_MODEL = process.env.GROQ_MODEL || 'llama-3.3-70b-versatile';

/**
 * Configuration par défaut pour les appels à l'API Groq
 */
export const GROQ_CONFIG = {
  model: GROQ_MODEL,
  max_tokens: 2048,
  temperature: 0.7,
};

/**
 * Vérifie si l'API Groq est configurée et opérationnelle
 * @returns {boolean}
 */
export const isGroqConfigured = () => {
  return !!process.env.GROQ_API_KEY;
};

export default groq;
