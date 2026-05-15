import { Request, Response, NextFunction } from 'express';
import { authService } from '../services/auth.service';

export const authController = {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body as { email: string; password: string };
      if (!email || !password) {
        res.status(400).json({ message: 'Email and password are required' });
        return;
      }
      const token = await authService.register(email, password);
      res.status(201).json({ token });
    } catch (err) {
      next(err);
    }
  },

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { email, password } = req.body as { email: string; password: string };
      if (!email || !password) {
        res.status(400).json({ message: 'Email and password are required' });
        return;
      }
      const token = await authService.login(email, password);
      res.json({ token });
    } catch (err) {
      next(err);
    }
  },
};
