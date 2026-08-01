import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { MunicipalityProvider } from './context/MunicipalityContext';
import { FiltersProvider } from './context/FiltersContext';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { LoginPage } from './pages/LoginPage';
import { HeatmapPage } from './pages/HeatmapPage';
import { AlertsPage } from './pages/AlertsPage';
import { PatternsPage } from './pages/PatternsPage';
import { ReportsPage } from './pages/ReportsPage';
import { GenerateReportPage } from './pages/GenerateReportPage';
import { NotFoundPage } from './pages/NotFoundPage';

export default function App() {
  return (
    <AuthProvider>
      <MunicipalityProvider>
        <FiltersProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route element={<DashboardLayout />}>
              <Route path="/mapa" element={<HeatmapPage />} />
              <Route path="/alertas" element={<AlertsPage />} />
              <Route path="/patrones" element={<PatternsPage />} />
              <Route path="/reportes" element={<ReportsPage />} />
              <Route path="/generar-reporte" element={<GenerateReportPage />} />
            </Route>
            <Route path="/" element={<Navigate to="/mapa" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </FiltersProvider>
      </MunicipalityProvider>
    </AuthProvider>
  );
}
