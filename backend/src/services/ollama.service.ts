import { env } from '../config/env';
import { Message } from '../types';

interface OllamaMessage {
  role: string;
  content: string;
}

export const ollamaService = {
  async generateTitle(userMessage: string): Promise<string> {
    const response = await fetch(`${env.ollamaBaseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: env.ollamaModel,
        messages: [
          {
            role: 'user',
            content:
              `Generate a concise title (5–8 words) for a chat conversation that starts with the message below.\n` +
              `Rules: respond with ONLY the title, no quotes, no trailing punctuation, no explanation.\n\n` +
              `Message: ${userMessage}`,
          },
        ],
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama error: ${response.status} ${response.statusText}`);
    }

    const data = (await response.json()) as { message: { content: string } };
    return data.message.content.trim().replace(/^["'`]+|["'`]+$/g, '');
  },

  async chat(history: Message[]): Promise<string> {
    const messages: OllamaMessage[] = history.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const response = await fetch(`${env.ollamaBaseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: env.ollamaModel,
        messages,
        stream: false,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama error: ${response.status} ${response.statusText}`);
    }

    const data = (await response.json()) as { message: { content: string } };
    return data.message.content;
  },
};
