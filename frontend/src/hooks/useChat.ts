import { useState, useCallback } from 'react';
import { conversationService } from '../services/conversation.service';
import type { Conversation, Message } from '../types';

export function useChat(navigate: (path: string) => void = () => {}) {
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
    navigate(`/chat/${conv.id}`);
    setLoading(true);
    try {
      const msgs = await conversationService.getMessages(conv.id);
      setMessages(msgs);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  const resetToNewChat = useCallback(() => {
    setActiveConversation(null);
    setMessages([]);
    navigate('/');
  }, [navigate]);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!activeConversation) return;
      setSending(true);
      const tempId = `temp-${Date.now()}`;
      const tempUserMessage: Message = {
        id: tempId,
        conversation_id: activeConversation.id,
        role: 'user',
        content,
        created_at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, tempUserMessage]);
      try {
        const { userMessage, assistantMessage, conversationTitle } = await conversationService.sendMessage(
          activeConversation.id,
          content,
        );
        setMessages((prev) => [...prev.filter((m) => m.id !== tempId), userMessage, assistantMessage]);

        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeConversation.id
              ? { ...c, ...(conversationTitle ? { title: conversationTitle } : {}), updated_at: new Date().toISOString() }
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
        navigate('/');
      }
    },
    [activeConversation, navigate],
  );

  // Creates a conversation and sends the first message atomically (avoids stale state race)
  const startConversationWithMessage = useCallback(async (content: string) => {
    const conv = await conversationService.create();
    setConversations((prev) => [conv, ...prev]);
    setActiveConversation(conv);
    navigate(`/chat/${conv.id}`);
    const tempId = `temp-${Date.now()}`;
    setMessages([{
      id: tempId,
      conversation_id: conv.id,
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    }]);
    setSending(true);
    try {
      const { userMessage, assistantMessage, conversationTitle } = await conversationService.sendMessage(conv.id, content);
      setMessages([userMessage, assistantMessage]);
      setConversations((prev) =>
        prev
          .map((c) => (c.id === conv.id ? { ...c, ...(conversationTitle ? { title: conversationTitle } : {}), updated_at: new Date().toISOString() } : c))
          .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()),
      );
    } finally {
      setSending(false);
    }
  }, [navigate]);

  return {
    conversations,
    activeConversation,
    messages,
    loading,
    sending,
    loadConversations,
    selectConversation,
    resetToNewChat,
    sendMessage,
    deleteConversation,
    startConversationWithMessage,
  };
}
