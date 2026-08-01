import React from 'react';
import ReactDOM from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import L from 'leaflet';

// Adjuntar Leaflet a window globalmente antes de cargar leaflet.heat
if (typeof window !== 'undefined') {
  window.L = L;
}

import 'leaflet.heat';
import App from './App';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HashRouter>
      <App />
    </HashRouter>
  </React.StrictMode>
);
