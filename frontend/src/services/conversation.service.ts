import api from './api';
import type { Conversation, Message } from '../types';

export const conversationService = {
  async list(): Promise<Conversation[]> {
    const { data } = await api.get<Conversation[]>('/conversations');
    return data;
  },

  async create(): Promise<Conversation> {
    const { data } = await api.post<Conversation>('/conversations');
    return data;
  },

  async getMessages(conversationId: string): Promise<Message[]> {
    const { data } = await api.get<Message[]>(`/conversations/${conversationId}/messages`);
    return data;
  },

  async sendMessage(
    conversationId: string,
    content: string,
  ): Promise<{ userMessage: Message; assistantMessage: Message; conversationTitle?: string }> {
    const { data } = await api.post<{ userMessage: Message; assistantMessage: Message; conversationTitle?: string }>(
      `/conversations/${conversationId}/messages`,
      { content },
    );
    return data;
  },

  async delete(conversationId: string): Promise<void> {
    await api.delete(`/conversations/${conversationId}`);
  },
};
