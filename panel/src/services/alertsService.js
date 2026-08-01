import { reportsService } from './reportsService';

// Servicio de gestión de estado de alertas
export const alertsService = {
  async getAlerts(district) {
    const data = await reportsService.getDashboardData(district);
    return data.alertas || [];
  },

  updateAlertStatus(alertId, newStatus, user = 'Operador Municipal') {
    return {
      alertId,
      status: newStatus,
      updatedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      user
    };
  },

  assignResponsible(alertId, responsible) {
    return {
      alertId,
      responsible
    };
  },

  addInternalNote(alertId, noteText) {
    return {
      alertId,
      noteText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
  }
};
