/**
 * Indicateur de frappe
 * Affiche une animation pendant que l'IA génère sa réponse
 */

import { Bot } from 'lucide-react';

/**
 * Composant TypingIndicator
 * Affiche 3 points qui pulsent pour indiquer que l'IA écrit
 */
const TypingIndicator = () => {
  return (
    <div className="flex items-start gap-3 animate-fadeIn">
      {/* Avatar IA */}
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent flex items-center justify-center">
        <Bot className="w-4 h-4 text-white" />
      </div>

      {/* Bulle avec animation */}
      <div className="bg-white px-4 py-3 rounded-[20px_20px_20px_4px] border border-gray-100 shadow-sm">
        <div className="flex items-center gap-1">
          <span
            className="w-2 h-2 bg-gray-400 rounded-full animate-typing"
            style={{ animationDelay: '0ms' }}
          />
          <span
            className="w-2 h-2 bg-gray-400 rounded-full animate-typing"
            style={{ animationDelay: '150ms' }}
          />
          <span
            className="w-2 h-2 bg-gray-400 rounded-full animate-typing"
            style={{ animationDelay: '300ms' }}
          />
        </div>
      </div>
    </div>
  );
};

export default TypingIndicator;
