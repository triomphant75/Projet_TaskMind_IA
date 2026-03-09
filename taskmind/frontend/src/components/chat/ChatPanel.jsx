/**
 * Panneau de chat principal
 * Affiche les messages et permet d'interagir avec l'IA TaskMind
 */

import { useEffect, useRef } from 'react';
import { Trash2, Bot } from 'lucide-react';
import MessageBubble from './MessageBubble';
import ChatInput from './ChatInput';
import TypingIndicator from './TypingIndicator';
import { EmptyChat } from '../ui/EmptyState';
import Button from '../ui/Button';
import { ConfirmModal } from '../ui/Modal';
import { useChat } from '../../hooks/useChat';
import { useState } from 'react';

/**
 * Composant ChatPanel
 */
const ChatPanel = () => {
  const {
    messages,
    isLoading,
    sendMessage,
    clearHistory,
    hasMessages,
  } = useChat(true); // Charger l'historique automatiquement

  const [showClearModal, setShowClearModal] = useState(false);
  const messagesEndRef = useRef(null);

  // Auto-scroll vers le bas à chaque nouveau message
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading]);

  // Gérer l'envoi de message
  const handleSendMessage = async (message) => {
    await sendMessage(message);
  };

  // Gérer l'effacement de l'historique
  const handleClearHistory = async () => {
    await clearHistory();
    setShowClearModal(false);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-card overflow-hidden border border-gray-100/80">
      {/* Header modernisé */}
      <div className="flex items-center justify-between px-4 py-3 border-b"
        style={{ background: 'linear-gradient(135deg, #1E3A5F 0%, #2E75B6 100%)' }}>
        <div className="flex items-center gap-3">
          {/* Icône animée avec halo */}
          <div className="relative">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: 'rgba(78, 205, 196, 0.2)', boxShadow: '0 0 16px rgba(78, 205, 196, 0.25)' }}>
              <Bot className="w-5 h-5 text-accent animate-pulse-slow" />
            </div>
            {/* Point de statut actif */}
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-accent border-2 border-primary" />
          </div>
          <div>
            <h2 className="font-semibold text-white text-sm leading-tight">TaskMind IA</h2>
            <p className="text-xs text-white/60">Assistant de planification intelligent</p>
          </div>
        </div>

        {hasMessages && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowClearModal(true)}
            className="text-white/60 hover:text-white hover:bg-white/10 rounded-lg"
            leftIcon={<Trash2 className="w-3.5 h-3.5" />}
          >
            Effacer
          </Button>
        )}
      </div>

      {/* Zone des messages avec fond légèrement différent */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4"
        style={{ background: 'linear-gradient(180deg, #f8fafc 0%, #eef2f7 100%)' }}>
        {!hasMessages ? (
          <div className="h-full flex items-center justify-center">
            <EmptyChat />
          </div>
        ) : (
          <>
            {/* Message d'accueil si c'est la première utilisation */}
            {messages.length === 0 && (
              <div className="text-center text-gray-500 py-8">
                <p>Commencez par décrire vos tâches ou projets.</p>
                <p className="text-sm mt-2">
                  Par exemple: "J'ai un examen lundi et un projet à rendre mercredi"
                </p>
              </div>
            )}

            {/* Liste des messages */}
            {messages.map((message, index) => (
              <MessageBubble
                key={index}
                role={message.role}
                content={message.content}
                timestamp={message.timestamp}
              />
            ))}

            {/* Indicateur de frappe */}
            {isLoading && <TypingIndicator />}

            {/* Élément pour le scroll automatique */}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Zone de saisie */}
      <ChatInput
        onSendMessage={handleSendMessage}
        isLoading={isLoading}
      />

      {/* Modal de confirmation d'effacement */}
      <ConfirmModal
        isOpen={showClearModal}
        onClose={() => setShowClearModal(false)}
        onConfirm={handleClearHistory}
        title="Effacer la conversation"
        message="Êtes-vous sûr de vouloir effacer tout l'historique de la conversation ? Cette action est irréversible."
        confirmText="Effacer"
        cancelText="Annuler"
      />
    </div>
  );
};

export default ChatPanel;
