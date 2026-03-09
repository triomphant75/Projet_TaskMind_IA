/**
 * Zone de saisie du chat
 * Permet d'envoyer des messages à l'IA
 */

import { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';

/**
 * Composant ChatInput
 * @param {Object} props
 * @param {function} props.onSendMessage - Fonction appelée lors de l'envoi
 * @param {boolean} props.isLoading - État de chargement
 * @param {string} props.placeholder - Texte du placeholder
 */
const ChatInput = ({
  onSendMessage,
  isLoading = false,
  placeholder = "Décrivez vos tâches ou posez une question...",
}) => {
  const [message, setMessage] = useState('');
  const textareaRef = useRef(null);

  // Auto-resize du textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [message]);

  // Focus sur le textarea au montage
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, []);

  // Envoyer le message
  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmedMessage = message.trim();
    if (!trimmedMessage || isLoading) return;

    onSendMessage(trimmedMessage);
    setMessage('');

    // Reset la hauteur du textarea
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
  };

  // Gérer Entrée pour envoyer (Shift+Entrée pour nouvelle ligne)
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const canSend = message.trim().length > 0 && !isLoading;

  return (
    <form
      onSubmit={handleSubmit}
      className="border-t bg-white p-4"
    >
      <div className="flex items-end gap-3">
        {/* Textarea */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={isLoading}
            rows={1}
            className="
              w-full px-4 py-3 pr-12
              border border-gray-300 rounded-xl
              resize-none overflow-hidden
              focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent
              disabled:opacity-50 disabled:bg-gray-50
              transition-all duration-200
            "
            style={{ minHeight: '48px', maxHeight: '150px' }}
          />

          {/* Compteur de caractères */}
          {message.length > 4000 && (
            <span className="absolute bottom-2 right-14 text-xs text-red-500">
              {message.length}/5000
            </span>
          )}
        </div>

        {/* Bouton d'envoi */}
        <button
          type="submit"
          disabled={!canSend}
          className={`
            flex-shrink-0 w-12 h-12 rounded-xl
            flex items-center justify-center
            transition-all duration-200
            ${canSend
              ? 'bg-primary hover:bg-primary-light text-white shadow-lg hover:shadow-xl'
              : 'bg-gray-100 text-gray-400 cursor-not-allowed'
            }
          `}
          aria-label="Envoyer le message"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>

      {/* Indice d'utilisation */}
      <p className="text-xs text-gray-400 mt-2 text-center">
        Appuyez sur Entrée pour envoyer, Shift+Entrée pour une nouvelle ligne
      </p>
    </form>
  );
};

export default ChatInput;
