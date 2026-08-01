import { reportsService } from './reportsService';

export const complaintsService = {
  async getComplaints(district) {
    const data = await reportsService.getDashboardData(district);
    return data.mapa?.puntosDetallados || [];
  },

  updateComplaintStatus(complaintId, newStatus, user = 'Analista Municipal', observation = '') {
    return {
      complaintId,
      newStatus,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
      user,
      observation
    };
  },

  assignResponsible(complaintId, responsible, area = 'Unidad de Extorsión', deadline = '24 horas', priority = 'Alta') {
    return {
      complaintId,
      responsible,
      area,
      deadline,
      priority,
      assignedAt: new Date().toISOString().replace('T', ' ').substring(0, 16)
    };
  },

  deriveComplaint(complaintId, institution, trackingCode, reason = 'Investigación penal especializada') {
    return {
      complaintId,
      institution,
      trackingCode,
      reason,
      derivedAt: new Date().toISOString().replace('T', ' ').substring(0, 16),
      status: 'derivada'
    };
  }
};
