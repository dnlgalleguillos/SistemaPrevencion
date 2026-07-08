export function exportarAcuerdosCSV(acuerdos) {
  const ESTADOS = { implementado: 'Implementado', en_proceso: 'En proceso', pendiente: 'Pendiente', vencido: 'Vencido' };
  const filas = [
    ['N° Acuerdo', 'N° Acta', 'Fecha Acta', 'Descripción', 'Responsable', 'Plazo', 'Prioridad', 'Estado', '% Avance', 'Observaciones', 'Fecha Implementación'],
  ];
  for (const ac of acuerdos) {
    filas.push([
      `${ac.acta_id}-${ac.numero_acuerdo}`,
      ac.numero_acta,
      ac.fecha_reunion ? ac.fecha_reunion.split('-').reverse().join('/') : '',
      ac.descripcion,
      ac.responsable,
      ac.plazo ? ac.plazo.split('-').reverse().join('/') : '',
      (ac.prioridad || '').toUpperCase(),
      ESTADOS[ac.estado] || ac.estado,
      `${ac.porcentaje_avance || 0}%`,
      ac.descripcion_avance || '',
      ac.fecha_implementacion ? ac.fecha_implementacion.split('-').reverse().join('/') : '',
    ]);
  }
  const csv = filas.map((f) => f.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `CPHS_Acuerdos_Falabella_Calama_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
