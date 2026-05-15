import { useState } from 'react';
import axios from 'axios';
import { authService } from '../services/auth.service';
import { useAuthContext } from '../context/AuthContext';

export function useAuth() {
  const { login } = useAuthContext();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleRegister(email: string, password: string): Promise<boolean> {
    setError(null);
    setLoading(true);
    try {
      const token = await authService.register(email, password);
      login(token);
      return true;
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err) ? (err.response?.data as { message?: string })?.message ?? err.message : 'Registration failed';
      setError(msg);
      return false;
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin(email: string, password: string): Promise<boolean> {
    setError(null);
    setLoading(true);
    try {
      const token = await authService.login(email, password);
      login(token);
      return true;
    } catch (err: unknown) {
      const msg = axios.isAxiosError(err) ? (err.response?.data as { message?: string })?.message ?? err.message : 'Login failed';
      setError(msg);
      return false;
    } finally {
      setLoading(false);
    }
  }

  return { handleRegister, handleLogin, error, loading };
}
