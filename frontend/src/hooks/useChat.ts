import { useState, useCallback } from 'react';
import { conversationService } from '../services/conversation.service';
import type { Conversation, Message } from '../types';

export function useChat() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);

  const loadConversations = useCallback(async () => {
    setLoading(true);
    try {
      const data = await conversationService.list();
      setConversations(data);
    } finally {
      setLoading(false);
    }
  }, []);

  const selectConversation = useCallback(async (conv: Conversation) => {
    setActiveConversation(conv);
    setLoading(true);
    try {
      const msgs = await conversationService.getMessages(conv.id);
      setMessages(msgs);
    } finally {
      setLoading(false);
    }
  }, []);

  const startNewConversation = useCallback(async () => {
    const conv = await conversationService.create();
    setConversations((prev) => [conv, ...prev]);
    setActiveConversation(conv);
    setMessages([]);
    return conv;
  }, []);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!activeConversation) return;
      setSending(true);
      try {
        const { userMessage, assistantMessage } = await conversationService.sendMessage(
          activeConversation.id,
          content,
        );
        setMessages((prev) => [...prev, userMessage, assistantMessage]);

        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeConversation.id
              ? { ...c, title: userMessage.content.length > 60
                  ? userMessage.content.slice(0, 60) + '…'
                  : userMessage.content, updated_at: new Date().toISOString() }
              : c,
          ).sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()),
        );
      } finally {
        setSending(false);
      }
    },
    [activeConversation],
  );

  const deleteConversation = useCallback(
    async (convId: string) => {
      await conversationService.delete(convId);
      setConversations((prev) => prev.filter((c) => c.id !== convId));
      if (activeConversation?.id === convId) {
        setActiveConversation(null);
        setMessages([]);
      }
    },
    [activeConversation],
  );

  // Creates a conversation and sends the first message atomically (avoids stale state race)
  const startConversationWithMessage = useCallback(async (content: string) => {
    const conv = await conversationService.create();
    setConversations((prev) => [conv, ...prev]);
    setActiveConversation(conv);
    setMessages([]);
    setSending(true);
    try {
      const { userMessage, assistantMessage } = await conversationService.sendMessage(conv.id, content);
      setMessages([userMessage, assistantMessage]);
      const title = content.length > 60 ? content.slice(0, 60) + '…' : content;
      setConversations((prev) =>
        prev
          .map((c) => (c.id === conv.id ? { ...c, title, updated_at: new Date().toISOString() } : c))
          .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()),
      );
    } finally {
      setSending(false);
    }
  }, []);

  return {
    conversations,
    activeConversation,
    messages,
    loading,
    sending,
    loadConversations,
    selectConversation,
    startNewConversation,
    sendMessage,
    deleteConversation,
    startConversationWithMessage,
  };
}
