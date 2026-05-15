import { Request, Response, NextFunction } from 'express';
import { conversationService } from '../services/conversation.service';

export const conversationController = {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const conversations = await conversationService.listConversations(req.user!.id);
      res.json(conversations);
    } catch (err) {
      next(err);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const conversation = await conversationService.createConversation(req.user!.id);
      res.status(201).json(conversation);
    } catch (err) {
      next(err);
    }
  },

  async getMessages(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const messages = await conversationService.getMessages(req.params.id, req.user!.id);
      res.json(messages);
    } catch (err) {
      next(err);
    }
  },

  async sendMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { content } = req.body as { content: string };
      if (!content?.trim()) {
        res.status(400).json({ message: 'Message content is required' });
        return;
      }
      const result = await conversationService.sendMessage(req.params.id, req.user!.id, content);
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  },

  async deleteConversation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await conversationService.deleteConversation(req.params.id, req.user!.id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  },
};
