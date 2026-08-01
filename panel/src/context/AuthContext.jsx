import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  // Aislamiento por Tenant / Municipalidad:
  // TODO: Conectar aquí con el backend de autenticación real (JWT/OAuth) para obtener las credenciales y el municipalityId del usuario autenticado.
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

  const activeMunicipality = {
    id: municipality.toLowerCase().replace(/\s+/g, '-'),
    name: municipality,
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, municipality, activeMunicipality, user: { district: municipality }, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe ser usado dentro de AuthProvider');
  return context;
}
