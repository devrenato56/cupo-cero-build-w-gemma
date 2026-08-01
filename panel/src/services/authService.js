import { AUTH_SESSION_KEY, DEMO_CREDENTIAL } from '../utils/constants';

export const authService = {
  login(municipality, credential) {
    if (credential !== DEMO_CREDENTIAL) {
      throw new Error('La credencial no es correcta. Para esta demostración, usa codisec2026.');
    }
    sessionStorage.setItem(AUTH_SESSION_KEY, municipality);
    return { municipality, authenticated: true };
  },

  logout() {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
  },

  getCurrentSession() {
    return sessionStorage.getItem(AUTH_SESSION_KEY);
  },

  isAuthenticated() {
    return Boolean(sessionStorage.getItem(AUTH_SESSION_KEY));
  }
};
