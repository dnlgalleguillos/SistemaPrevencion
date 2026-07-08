import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const MESES_ES = ['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];

function fmtFecha(iso) {
  if (!iso) return '-';
  const d = new Date(iso + 'T12:00:00');
  return `${d.getDate()} de ${MESES_ES[d.getMonth()]} de ${d.getFullYear()}`;
}

export function generarCertificadoPDF({ participante, capacitacion, evaluacion }) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  // ── Encabezado azul ───────────────────────────────────────
  doc.setFillColor(30, 58, 138);
  doc.rect(0, 0, 210, 42, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('CERTIFICADO DE CAPACITACIÓN', 105, 18, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('Falabella Retail S.A. · Mall Calama · Departamento SSO', 105, 27, { align: 'center' });
  doc.text('Av. Balmaceda 2707, Calama, Región de Antofagasta', 105, 33, { align: 'center' });

  // ── Cuerpo ─────────────────────────────────────────────────
  doc.setTextColor(30, 41, 59);
  let y = 58;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.text('Falabella Retail S.A. certifica que:', 105, y, { align: 'center' });

  y += 14;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.text(participante.nombre.toUpperCase(), 105, y, { align: 'center' });

  y += 8;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(`RUT: ${participante.rut}  ·  ${participante.cargo || ''}  ·  Área: ${participante.area || ''}`, 105, y, { align: 'center' });

  y += 14;
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(11);
  doc.text('Ha participado en la capacitación denominada:', 105, y, { align: 'center' });

  y += 12;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(30, 58, 138);
  const titleLines = doc.splitTextToSize(`"${capacitacion.titulo}"`, 165);
  doc.text(titleLines, 105, y, { align: 'center' });
  y += titleLines.length * 7 + 8;

  // ── Tabla de detalles ──────────────────────────────────────
  doc.setTextColor(30, 41, 59);
  const tipoLabel = { induccion:'Inducción', obligatoria:'Obligatoria', especifica:'Específica', charla:'Charla', taller:'Taller', simulacro:'Simulacro' };
  const modalLabel = { presencial:'Presencial', online:'Online / E-learning', mixta:'Mixta' };

  const filas = [
    ['Tipo de capacitación', tipoLabel[capacitacion.tipo] || capacitacion.tipo],
    ['Modalidad',            modalLabel[capacitacion.modalidad] || capacitacion.modalidad],
    ['Fecha de realización', fmtFecha(capacitacion.fecha_programada)],
    ['Duración',             capacitacion.duracion_horas ? `${capacitacion.duracion_horas} hora${capacitacion.duracion_horas !== 1 ? 's' : ''}` : '-'],
    ['Relator/a',            capacitacion.relator || '-'],
    ['Empresa relatora',     capacitacion.empresa_relator || 'Empresa Retail Calama'],
    ['Marco legal',          capacitacion.marco_legal || '-'],
  ];
  if (evaluacion && evaluacion.nota !== null) {
    filas.push(['Calificación obtenida', `${evaluacion.nota} / 100 — ${evaluacion.aprobado ? 'APROBADO ✓' : 'REPROBADO ✗'}`]);
  }

  autoTable(doc, {
    startY: y,
    body: filas,
    theme: 'plain',
    styles: { fontSize: 10, cellPadding: { top: 3, bottom: 3, left: 4, right: 4 } },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 55, textColor: [30, 58, 138] },
      1: { cellWidth: 110 },
    },
    margin: { left: 22, right: 22 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  y = doc.lastAutoTable.finalY + 18;
  if (y > 242) y = 242;

  // ── Líneas de firma ────────────────────────────────────────
  doc.setDrawColor(30, 58, 138);
  doc.setLineWidth(0.4);
  doc.line(22, y + 15, 95, y + 15);
  doc.line(115, y + 15, 188, y + 15);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(30, 41, 59);
  doc.text(capacitacion.relator || 'Relator/a', 58.5, y + 20, { align: 'center' });
  doc.text('Daniel Galleguillos Cruz', 151.5, y + 20, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100, 116, 139);
  doc.text('Relator/a · ' + (capacitacion.empresa_relator || 'Empresa Retail Calama'), 58.5, y + 25, { align: 'center' });
  doc.text('Experto en Prevención de Riesgos · SSO', 151.5, y + 25, { align: 'center' });

  // ── Pie de página ──────────────────────────────────────────
  doc.setFillColor(30, 58, 138);
  doc.rect(0, 282, 210, 15, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(7.5);
  doc.text(
    `Emitido el ${fmtFecha(new Date().toISOString().slice(0,10))} · DS N°40 · Ley 16.744 · Empresa Retail Calama`,
    105, 291, { align: 'center' }
  );

  const nombre = `Cert_${participante.nombre.replace(/\s+/g,'_')}_${capacitacion.titulo.substring(0,18).replace(/\s+/g,'_')}.pdf`;
  doc.save(nombre);
}
