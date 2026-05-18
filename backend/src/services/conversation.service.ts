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
    const isFirstMessage = messageCount === 1;

    const history = await conversationRepository.getMessages(conversationId);
    const [assistantReply, generatedTitle] = await Promise.all([
      ollamaService.chat(history),
      isFirstMessage ? ollamaService.generateTitle(content) : Promise.resolve(null),
    ]);

    if (generatedTitle) {
      await conversationRepository.updateTitle(conversationId, generatedTitle);
    }

    const assistantMessage = await conversationRepository.addMessage(conversationId, 'assistant', assistantReply);
    await conversationRepository.touchUpdatedAt(conversationId);

    return { userMessage, assistantMessage, conversationTitle: generatedTitle ?? undefined };
  },

  async deleteConversation(conversationId: string, userId: string): Promise<void> {
    const conv = await conversationRepository.findById(conversationId, userId);
    if (!conv) throw new Error('Conversation not found');
    await conversationRepository.delete(conversationId, userId);
  },
};
