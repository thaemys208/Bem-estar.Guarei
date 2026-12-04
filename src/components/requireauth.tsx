import { type ReactElement } from 'react';
import { Navigate, useLocation } from 'react-router';
import { isAuthenticated } from '@/lib/auth';

interface RequireAuthProps {
  children: ReactElement;
}

/**
 * Envolve páginas protegidas. Se o usuário não estiver autenticado,
 * redireciona para /login preservando a rota de destino.
 */
export default function RequireAuth({ children }: RequireAuthProps) {
  const location = useLocation();

  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}
