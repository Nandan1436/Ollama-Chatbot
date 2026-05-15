import { conversationRepository } from '../repositories/conversation.repository';
import { ollamaService } from './ollama.service';
import { Conversation, Message } from '../types';

export const conversationService = {
  async listConversations(userId: string): Promise<Conversation[]> {
    return conversationRepository.findAllByUser(userId);
  },

  async createConversation(userId: string): Promise<Conversation> {
    return conversationRepository.create(userId, 'New conversation');
  },

  async getMessages(conversationId: string, userId: string): Promise<Message[]> {
    const conv = await conversationRepository.findById(conversationId, userId);
    if (!conv) throw new Error('Conversation not found');
    return conversationRepository.getMessages(conversationId);
  },

  async sendMessage(
    conversationId: string,
    userId: string,
    content: string,
  ): Promise<{ userMessage: Message; assistantMessage: Message }> {
    const conv = await conversationRepository.findById(conversationId, userId);
    if (!conv) throw new Error('Conversation not found');

    const userMessage = await conversationRepository.addMessage(conversationId, 'user', content);

    const messageCount = await conversationRepository.countMessages(conversationId);
    if (messageCount === 1) {
      const title = content.length > 60 ? content.slice(0, 60) + '…' : content;
      await conversationRepository.updateTitle(conversationId, title);
    }

    const history = await conversationRepository.getMessages(conversationId);
    const assistantReply = await ollamaService.chat(history);

    const assistantMessage = await conversationRepository.addMessage(conversationId, 'assistant', assistantReply);
    await conversationRepository.touchUpdatedAt(conversationId);

    return { userMessage, assistantMessage };
  },

  async deleteConversation(conversationId: string, userId: string): Promise<void> {
    const conv = await conversationRepository.findById(conversationId, userId);
    if (!conv) throw new Error('Conversation not found');
    await conversationRepository.delete(conversationId, userId);
  },
};
