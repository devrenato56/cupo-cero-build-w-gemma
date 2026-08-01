import { reportsService } from './reportsService';

export const reportsGeneratorService = {
  async getReportData(district) {
    const rawData = await reportsService.getDashboardData(district);

    const code = `REP-${district.substring(0, 3).toUpperCase()}-2026-08-001`;

    return {
      code,
      district,
      raw: rawData,
      metricas: rawData.metricas || {},
      denuncias: rawData.mapa?.puntosDetallados || [],
      alertas: rawData.alertas || [],
      patrones: rawData.patrones || [],
      recomendaciones: [
        `Reforzar el patrullaje preventivo de Serenazgo en el sector Mercado Principal durante el horario de 18:00 a 22:00 hrs.`,
        `Dar seguimiento prioritario a la derivación de oficio OF-PNP-2026-0891 ante la DIRINCRI sobre el Patrón PTR-00892.`,
        `Realizar campaña comunitaria preventiva con gremios de transportistas e inspectores de paraderos finales.`,
        `Mantener el monitoreo permanente de cámaras de videovigilancia en el perímetro del Colegio Distrital.`
      ]
    };
  },

  generatePDF(reportData, config) {
    return {
      filename: `${reportData.code}_${config.type}.pdf`,
      generatedAt: new Date().toISOString()
    };
  },

  generateExcel(reportData, config) {
    return {
      filename: `${reportData.code}_${config.type}.xlsx`,
      sheets: ['Resumen', 'Denuncias', 'Alertas', 'Patrones', 'Derivaciones', 'Indicadores']
    };
  }
};
