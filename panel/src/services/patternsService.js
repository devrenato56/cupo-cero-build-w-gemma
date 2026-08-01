import { reportsService } from './reportsService';

export const patternsService = {
  async getPatterns(district) {
    const data = await reportsService.getDashboardData(district);
    return data.patrones || [];
  },

  updatePatternStatus(patternId, newStatus, noteText = '') {
    return {
      patternId,
      status: newStatus,
      noteText,
      updatedAt: new Date().toISOString().substring(0, 10)
    };
  },

  convertPatternToAlert(pattern, reason = 'Aumento repentino de denuncias asociadas') {
    return {
      id: `ALT-${Math.floor(100 + Math.random() * 900)}`,
      titulo: `Alerta generada desde Patrón: ${pattern.titulo}`,
      tipo: 'incremento',
      nivel: pattern.riesgo === 'critico' ? 'critica' : (pattern.riesgo === 'alto' ? 'alta' : 'media'),
      estado: 'nueva',
      sector: pattern.sectores ? pattern.sectores[0] : 'Sector General',
      modalidad: pattern.modalidades ? pattern.modalidades[0] : 'extorsion',
      denunciasVinculadas: pattern.denunciasVinculadas,
      variacion: 45,
      confianza: pattern.confianza,
      fechaDeteccion: 'Hace un momento',
      numeroAnonimizado: pattern.coincidencias?.telefonos ? pattern.coincidencias.telefonos[0] : '*** *** ****',
      responsable: 'Sin asignar',
      descripcion: `Alerta vinculada al Patrón ${pattern.id}. Motivo de generación: ${reason}.`,
      accionRecomendada: 'Revisar antecedentes en el apartado de Patrones y desplegar patrullaje focalizado.',
      lat: -11.9769,
      lng: -77.0058,
      casosRelacionados: pattern.denunciasDetalle ? pattern.denunciasDetalle.map(d => d.id) : [],
      lineaTiempo: pattern.lineaTiempo || [],
      notas: [`Alerta creada desde Patrón ${pattern.id} el ${new Date().toLocaleDateString()}`]
    };
  }
};
