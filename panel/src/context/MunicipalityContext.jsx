import React, { createContext, useContext, useState } from 'react';
import { distritosOrdenados, CENTROIDES } from '../utils/constants';
import { obtenerPoligonoDistrito } from '../utils/mapUtils';
import { useAuth } from './AuthContext';

const MunicipalityContext = createContext();

export function MunicipalityProvider({ children }) {
  const { municipality, activeMunicipality } = useAuth();
  const [distritos] = useState(distritosOrdenados());

  const currentCentroid = CENTROIDES[municipality] || [-11.9769, -77.0058];
  const currentPolygon = obtenerPoligonoDistrito(municipality);

  return (
    <MunicipalityContext.Provider value={{
      selectedDistrict: municipality,
      municipality: activeMunicipality || { id: municipality?.toLowerCase(), name: municipality },
      distritos,
      currentCentroid,
      currentPolygon
    }}>
      {children}
    </MunicipalityContext.Provider>
  );
}

export function useMunicipality() {
  const context = useContext(MunicipalityContext);
  if (!context) throw new Error('useMunicipality debe usarse dentro de MunicipalityProvider');
  return context;
}
