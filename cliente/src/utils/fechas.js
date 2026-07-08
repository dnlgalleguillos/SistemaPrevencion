// ============================================================
// Utilidades de fechas y horas
// ============================================================

// Devuelve la fecha y hora actual en el formato que espera el backend
export function obtenerFechaHoraActual() {
  const ahora = new Date();
  const fecha = ahora.toISOString().slice(0, 10); // YYYY-MM-DD
  const hora = ahora.toTimeString().slice(0, 5); // HH:MM
  return { fecha, hora };
}

// Formatea una fecha ISO (YYYY-MM-DD) a un formato legible en español, ej: "23 jun 2026"
export function formatFecha(fechaIso) {
  if (!fechaIso) return '-';
  const [anio, mes, dia] = fechaIso.split('-');
  const fecha = new Date(Number(anio), Number(mes) - 1, Number(dia));
  return fecha.toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatFechaHora(fechaIso, hora) {
  return `${formatFecha(fechaIso)} ${hora || ''}`.trim();
}

// Calcula los días entre hoy y una fecha objetivo (positivo = futuro, negativo = pasado)
export function diasHasta(fechaIso) {
  if (!fechaIso) return null;
  const hoy = new Date();
  hoy.setHours(0, 0, 0, 0);
  const [anio, mes, dia] = fechaIso.split('-');
  const objetivo = new Date(Number(anio), Number(mes) - 1, Number(dia));
  const msPorDia = 1000 * 60 * 60 * 24;
  return Math.round((objetivo - hoy) / msPorDia);
}
