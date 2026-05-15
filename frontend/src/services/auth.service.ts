import api from './api';

export const authService = {
  async register(email: string, password: string): Promise<string> {
    const { data } = await api.post<{ token: string }>('/auth/register', { email, password });
    return data.token;
  },

  async login(email: string, password: string): Promise<string> {
    const { data } = await api.post<{ token: string }>('/auth/login', { email, password });
    return data.token;
  },
};
