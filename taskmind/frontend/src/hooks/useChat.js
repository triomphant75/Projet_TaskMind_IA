/**
 * Hook personnalisé pour le chat avec l'IA
 * Gère l'envoi de messages, l'historique et l'état de chargement
 */

import { useState, useCallback, useEffect } from 'react';
import * as chatApi from '../api/chat.api';
import { useTasks } from './useTasks';
import toast from 'react-hot-toast';

/**
 * Hook pour gérer le chat avec TaskMind
 * @param {boolean} autoLoadHistory - Charger automatiquement l'historique au montage
 */
export const useChat = (autoLoadHistory = false) => {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const { refreshTasks } = useTasks();

  // ==============================================
  // CHARGEMENT DE L'HISTORIQUE
  // ==============================================

  /**
   * Charge l'historique de la conversation
   */
  const loadHistory = useCallback(async () => {
    try {
      const { messages: history } = await chatApi.getHistory();
      setMessages(history || []);
    } catch (err) {
      console.error('Erreur chargement historique:', err);
      // Ne pas afficher d'erreur à l'utilisateur pour le chargement initial
    }
  }, []);

  // Charger l'historique au montage si demandé
  useEffect(() => {
    if (autoLoadHistory) {
      loadHistory();
    }
  }, [autoLoadHistory, loadHistory]);

  // ==============================================
  // ENVOI DE MESSAGE
  // ==============================================

  /**
   * Envoie un message à l'IA et gère la réponse
   * @param {string} userMessage - Message de l'utilisateur
   * @returns {Promise<{success: boolean, tasksUpdated?: boolean}>}
   */
  const sendMessage = useCallback(async (userMessage) => {
    if (!userMessage.trim()) {
      return { success: false, error: 'Message vide' };
    }

    setIsLoading(true);
    setError(null);

    // Ajouter le message utilisateur immédiatement (optimistic update)
    const userMsg = {
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMsg]);

    try {
      // Appeler l'API
      const { text, tasksUpdated } = await chatApi.sendMessage(userMessage);

      // Ajouter la réponse de l'IA
      const assistantMsg = {
        role: 'assistant',
        content: text,
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, assistantMsg]);

      // Si des tâches ont été mises à jour, rafraîchir la liste
      if (tasksUpdated) {
        toast.success('Planning mis à jour', {
          icon: '✓',
          duration: 3000,
        });
        await refreshTasks();
      }

      return { success: true, tasksUpdated };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Erreur lors de l\'envoi du message';
      setError(errorMessage);

      // Retirer le message utilisateur en cas d'erreur
      setMessages(prev => prev.filter(m => m !== userMsg));

      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  }, [refreshTasks]);

  // ==============================================
  // GESTION DE L'HISTORIQUE
  // ==============================================

  /**
   * Efface l'historique de la conversation
   */
  const clearHistory = useCallback(async () => {
    try {
      await chatApi.clearHistory();
      setMessages([]);
      toast.success('Conversation effacée');
      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Erreur lors de l\'effacement';
      toast.error(errorMessage);
      return { success: false, error: errorMessage };
    }
  }, []);

  /**
   * Ajoute un message localement (sans appel API)
   * Utile pour les messages système
   */
  const addLocalMessage = useCallback((role, content) => {
    const msg = {
      role,
      content,
      timestamp: new Date().toISOString(),
      isLocal: true,
    };
    setMessages(prev => [...prev, msg]);
  }, []);

  // ==============================================
  // RETOUR DU HOOK
  // ==============================================

  return {
    // État
    messages,
    isLoading,
    error,

    // Actions
    sendMessage,
    loadHistory,
    clearHistory,
    addLocalMessage,

    // Utilitaires
    hasMessages: messages.length > 0,
    lastMessage: messages.length > 0 ? messages[messages.length - 1] : null,
  };
};

export default useChat;
