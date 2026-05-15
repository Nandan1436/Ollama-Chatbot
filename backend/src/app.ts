import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import authRoutes from './routes/auth.routes';
import conversationRoutes from './routes/conversation.routes';
import { errorMiddleware } from './middleware/error.middleware';

const app = express();

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/conversations', conversationRoutes);

app.use(errorMiddleware);

app.listen(env.port, () => {
  console.log(`Backend running on http://localhost:${env.port}`);
});
