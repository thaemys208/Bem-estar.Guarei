/**
 * Autenticação simples baseada em sessionStorage.
 * Sem backend — apenas controla o fluxo de tela no app.
 */

const AUTH_KEY = 'bemestargua_auth';

export function isAuthenticated(): boolean {
  try {
    return sessionStorage.getItem(AUTH_KEY) === 'true';
  } catch {
    return false;
  }
}

export function signIn(): void {
  try {
    sessionStorage.setItem(AUTH_KEY, 'true');
  } catch {
    // sessionStorage indisponível — ignora silenciosamente
  }
}

export function signOut(): void {
  try {
    sessionStorage.removeItem(AUTH_KEY);
  } catch {
    // ignora
  }
}
