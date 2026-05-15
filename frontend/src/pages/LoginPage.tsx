import { useNavigate } from 'react-router-dom';
import AuthForm from '../components/auth/AuthForm';
import { useAuth } from '../hooks/useAuth';

export default function LoginPage() {
  const navigate = useNavigate();
  const { handleLogin, error, loading } = useAuth();

  async function onSubmit(email: string, password: string) {
    const ok = await handleLogin(email, password);
    if (ok) navigate('/');
  }

  return (
    <AuthForm
      mode="login"
      onSubmit={onSubmit}
      error={error}
      loading={loading}
      onToggleMode={() => navigate('/register')}
    />
  );
}
