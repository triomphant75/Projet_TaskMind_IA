/**
 * Configuration du client Anthropic (Claude)
 * Initialise et exporte l'instance du SDK Anthropic
 */

import Anthropic from '@anthropic-ai/sdk';

// Vérification de la présence de la clé API
if (!process.env.ANTHROPIC_API_KEY) {
  console.warn('⚠️ ANTHROPIC_API_KEY non définie. Les fonctionnalités IA seront désactivées.');
}

/**
 * Instance du client Anthropic
 * Configurée avec la clé API depuis les variables d'environnement
 */
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

/**
 * Modèle Claude à utiliser
 * Par défaut: claude-haiku-4-5 (rapide et économique)
 * Alternatives: claude-sonnet-4-20250514 (équilibré), claude-opus-4-5-20251101 (puissant)
 */
export const CLAUDE_MODEL = process.env.CLAUDE_MODEL || 'claude-haiku-4-5';

/**
 * Configuration par défaut pour les appels à l'API Claude
 */
export const CLAUDE_CONFIG = {
  model: CLAUDE_MODEL,
  max_tokens: 2048,
  temperature: 0.7, // Légèrement créatif mais cohérent
};

/**
 * Vérifie si l'API Claude est configurée et opérationnelle
 * @returns {boolean}
 */
export const isClaudeConfigured = () => {
  return !!process.env.ANTHROPIC_API_KEY;
};

export default anthropic;
