import { useNavigate } from 'react-router-dom';
import AuthForm from '../components/auth/AuthForm';
import { useAuth } from '../hooks/useAuth';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { handleRegister, error, loading } = useAuth();

  async function onSubmit(email: string, password: string) {
    const ok = await handleRegister(email, password);
    if (ok) navigate('/');
  }

  return (
    <AuthForm
      mode="register"
      onSubmit={onSubmit}
      error={error}
      loading={loading}
      onToggleMode={() => navigate('/login')}
    />
  );
}
