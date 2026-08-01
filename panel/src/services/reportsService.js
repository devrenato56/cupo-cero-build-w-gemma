import { API_URL } from '../utils/constants';
import { obtenerDatosSinteticos } from '../data/demoData';

export const reportsService = {
  async getDashboardData(district) {
    try {
      const distritoEnc = encodeURIComponent(district);
      const [resMapa, resMetricas, resPatrones] = await Promise.all([
        fetch(`${API_URL}/mapa`).then(r => r.ok ? r.json() : null),
        fetch(`${API_URL}/metricas?sector=${distritoEnc}`).then(r => r.ok ? r.json() : null),
        fetch(`${API_URL}/patrones?sector=${distritoEnc}`).then(r => r.ok ? r.json() : null)
      ]);

      if (resMapa && resMetricas && resPatrones && resMapa.celdas) {
        return {
          mapa: resMapa,
          metricas: resMetricas,
          patrones: resPatrones.patrones || []
        };
      }
      return obtenerDatosSinteticos(district);
    } catch (error) {
      console.warn('API backend no disponible, cargando datos sintéticos de demostración:', error);
      return obtenerDatosSinteticos(district);
    }
  }
};
