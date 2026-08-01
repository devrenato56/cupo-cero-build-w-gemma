import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [municipality, setMunicipality] = useState(() => authService.getCurrentSession() || 'San Juan de Lurigancho');
  const [isAuthenticated, setIsAuthenticated] = useState(() => authService.isAuthenticated());

  const login = (distrito, credencial) => {
    const res = authService.login(distrito, credencial);
    setMunicipality(res.municipality);
    setIsAuthenticated(true);
  };

  const logout = () => {
    authService.logout();
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, municipality, setMunicipality, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe ser usado dentro de AuthProvider');
  return context;
}
