import React, { useState } from 'react';
import { useMunicipality } from '../../context/MunicipalityContext';
import { MapContainer } from '../ui/map/MapContainer';
import { MapControls } from '../ui/map/MapControls';
import { MapFiltersOverlay } from '../ui/map/MapFiltersOverlay';
import { MapLegend } from '../ui/map/MapLegend';
import { MapDisplayModeSelector } from '../ui/map/MapDisplayModeSelector';

export function ExtortionMap({ points = [], onSelectEntity }) {
  const { selectedDistrict, currentCentroid, currentPolygon } = useMunicipality();
  const [activeTheme, setActiveTheme] = useState('voyager');
  const [displayMode, setDisplayMode] = useState('auto');

  return (
    <div className="relative w-full h-full">
      {/* Overlays de Filtro de denuncias */}
      <MapFiltersOverlay />

      {/* Contenedor del Mapa con motor modular */}
      <MapContainer
        center={currentCentroid}
        zoom={12.5}
        polygon={currentPolygon}
        points={points}
        districtName={selectedDistrict}
        theme={activeTheme}
        displayMode={displayMode}
        onSelectEntity={onSelectEntity}
      >
        {({ handleZoomIn, handleZoomOut, handleResetView, currentZoom }) => (
          <>
            {/* Control de Modo de Visualización (Automático, Calor, Clústeres, Puntos) */}
            <MapDisplayModeSelector
              displayMode={displayMode}
              onChangeMode={setDisplayMode}
              currentZoom={currentZoom}
            />

            {/* Controles de Zoom, Centrado y Selección de Tema */}
            <MapControls
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
              onResetView={handleResetView}
              activeTheme={activeTheme}
              onThemeChange={setActiveTheme}
            />

            {/* Leyenda y Contador de Focos */}
            <MapLegend
              totalPoints={points.length}
              selectedDistrict={selectedDistrict}
            />
          </>
        )}
      </MapContainer>
    </div>
  );
}
