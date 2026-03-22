import { useState } from 'react';
import { authService } from '../services/api';

export function useAuth() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isAuthenticated = () => !!localStorage.getItem('edu-token');

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      // Backend retorna { access_token }, não { token }
      const { access_token } = await authService.login(email, password);
      localStorage.setItem('edu-token', access_token);
      return true;
    } catch (err: unknown) {
      const status = (err as { response?: { status?: number } })?.response?.status;
      setError(status === 401 ? 'Email ou senha inválidos.' : 'Erro ao conectar. Backend está ligado?');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('edu-token');
  };

  return { login, logout, loading, error, isAuthenticated };
}
