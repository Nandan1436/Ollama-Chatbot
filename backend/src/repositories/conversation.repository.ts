import { sql } from '../config/db';
import { Conversation, Message } from '../types';

export const conversationRepository = {
  async findAllByUser(userId: string): Promise<Conversation[]> {
    const rows = await sql`
      SELECT * FROM conversations
      WHERE user_id = ${userId}
      ORDER BY updated_at DESC
    `;
    return rows as Conversation[];
  },

  async findById(id: string, userId: string): Promise<Conversation | null> {
    const rows = await sql`
      SELECT * FROM conversations
      WHERE id = ${id} AND user_id = ${userId}
      LIMIT 1
    `;
    return (rows[0] as Conversation) ?? null;
  },

  async create(userId: string, title: string): Promise<Conversation> {
    const rows = await sql`
      INSERT INTO conversations (user_id, title)
      VALUES (${userId}, ${title})
      RETURNING *
    `;
    return rows[0] as Conversation;
  },

  async updateTitle(id: string, title: string): Promise<void> {
    await sql`UPDATE conversations SET title = ${title}, updated_at = NOW() WHERE id = ${id}`;
  },

  async touchUpdatedAt(id: string): Promise<void> {
    await sql`UPDATE conversations SET updated_at = NOW() WHERE id = ${id}`;
  },

  async delete(id: string, userId: string): Promise<void> {
    await sql`DELETE FROM conversations WHERE id = ${id} AND user_id = ${userId}`;
  },

  async getMessages(conversationId: string): Promise<Message[]> {
    const rows = await sql`
      SELECT * FROM messages
      WHERE conversation_id = ${conversationId}
      ORDER BY created_at ASC
    `;
    return rows as Message[];
  },

  async addMessage(conversationId: string, role: 'user' | 'assistant', content: string): Promise<Message> {
    const rows = await sql`
      INSERT INTO messages (conversation_id, role, content)
      VALUES (${conversationId}, ${role}, ${content})
      RETURNING *
    `;
    return rows[0] as Message;
  },

  async countMessages(conversationId: string): Promise<number> {
    const rows = await sql`SELECT COUNT(*) as count FROM messages WHERE conversation_id = ${conversationId}`;
    return parseInt((rows[0] as { count: string }).count, 10);
  },
};
