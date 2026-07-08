import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

function formatFecha(f) {
  if (!f) return '';
  const [y, m, d] = f.split('-');
  return `${d}/${m}/${y}`;
}

export function generarActaPDF(acta) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'letter' });
  const W = doc.internal.pageSize.getWidth();
  let y = 18;

  // ── Encabezado ──────────────────────────────────────────────
  doc.setFillColor(30, 58, 138);
  doc.rect(0, 0, W, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('FALABELLA MALL CALAMA', W / 2, 11, { align: 'center' });
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Comité Paritario de Higiene y Seguridad (CPHS)', W / 2, 18, { align: 'center' });
  doc.text('Ley 16.744 · DS N°54 · DS N°44', W / 2, 24, { align: 'center' });

  y = 36;
  doc.setTextColor(30, 58, 138);
  doc.setFontSize(13);
  doc.setFont('helvetica', 'bold');
  doc.text(
    `ACTA N°${acta.numero_acta} — REUNIÓN ${acta.tipo?.toUpperCase() || 'ORDINARIA'}`,
    W / 2, y, { align: 'center' }
  );

  y += 8;
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(
    `Fecha: ${formatFecha(acta.fecha_reunion)}   |   Hora: ${acta.hora_inicio || ''}–${acta.hora_termino || ''}   |   Lugar: ${acta.lugar || ''}`,
    W / 2, y, { align: 'center' }
  );

  // Línea separadora
  y += 5;
  doc.setDrawColor(30, 58, 138);
  doc.setLineWidth(0.5);
  doc.line(14, y, W - 14, y);
  y += 6;

  // ── Quórum ───────────────────────────────────────────────────
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('QUÓRUM', 14, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  const quorumText = `Integrantes presentes: ${acta.quorum || 0} de ${acta.total_integrantes || 6}. Estado: ${acta.quorum_valido ? '✓ Quórum válido' : '✗ Sin quórum'}`;
  doc.text(quorumText, 14, y);
  y += 8;

  // ── Asistencia ───────────────────────────────────────────────
  if (acta.asistencia?.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('ASISTENCIA', 14, y);
    y += 3;

    const empresa = acta.asistencia.filter((a) => a.tipo === 'empresa');
    const trabajadores = acta.asistencia.filter((a) => a.tipo === 'trabajador');

    autoTable(doc, {
      startY: y,
      head: [['Representantes Empresa', 'Asistió', 'Representantes Trabajadores', 'Asistió']],
      body: Array.from({ length: Math.max(empresa.length, trabajadores.length) }, (_, i) => [
        empresa[i]?.nombre || '',
        empresa[i] ? (empresa[i].asistio ? '✓' : '✗') : '',
        trabajadores[i]?.nombre || '',
        trabajadores[i] ? (trabajadores[i].asistio ? '✓' : '✗') : '',
      ]),
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold', fontSize: 8 },
      columnStyles: { 1: { halign: 'center', cellWidth: 18 }, 3: { halign: 'center', cellWidth: 18 } },
      margin: { left: 14, right: 14 },
    });
    y = doc.lastAutoTable.finalY + 6;
  }

  // ── Temas tratados ───────────────────────────────────────────
  if (acta.temas?.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('TEMAS TRATADOS', 14, y);
    y += 3;

    autoTable(doc, {
      startY: y,
      head: [['N°', 'Descripción del tema', 'Responsable', 'Observaciones']],
      body: acta.temas.map((t) => [t.numero_tema, t.descripcion, t.responsable, t.observaciones || '']),
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold', fontSize: 8 },
      columnStyles: { 0: { cellWidth: 10, halign: 'center' }, 2: { cellWidth: 28 }, 3: { cellWidth: 36 } },
      margin: { left: 14, right: 14 },
    });
    y = doc.lastAutoTable.finalY + 6;
  }

  // ── Acuerdos ─────────────────────────────────────────────────
  if (acta.acuerdos?.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.text('ACUERDOS TOMADOS', 14, y);
    y += 3;

    autoTable(doc, {
      startY: y,
      head: [['N°', 'Descripción del acuerdo', 'Responsable', 'Plazo', 'Prioridad']],
      body: acta.acuerdos.map((ac) => [
        ac.numero_acuerdo,
        ac.descripcion,
        ac.responsable,
        formatFecha(ac.plazo),
        ac.prioridad?.toUpperCase() || 'MEDIA',
      ]),
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold', fontSize: 8 },
      columnStyles: {
        0: { cellWidth: 10, halign: 'center' },
        2: { cellWidth: 28 },
        3: { cellWidth: 22, halign: 'center' },
        4: { cellWidth: 20, halign: 'center' },
      },
      didParseCell: (data) => {
        if (data.column.index === 4 && data.section === 'body') {
          const val = data.cell.raw;
          if (val === 'ALTA') data.cell.styles.textColor = [220, 38, 38];
          else if (val === 'MEDIA') data.cell.styles.textColor = [202, 138, 4];
          else data.cell.styles.textColor = [22, 163, 74];
        }
      },
      margin: { left: 14, right: 14 },
    });
    y = doc.lastAutoTable.finalY + 6;
  }

  // ── Próxima reunión ──────────────────────────────────────────
  if (acta.fecha_proxima_reunion) {
    if (y > 240) { doc.addPage(); y = 18; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.setTextColor(30, 58, 138);
    doc.text(`Próxima reunión ordinaria: ${formatFecha(acta.fecha_proxima_reunion)}`, 14, y);
    y += 6;
  }

  // ── Observaciones generales ──────────────────────────────────
  if (acta.observaciones) {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(71, 85, 105);
    const lines = doc.splitTextToSize(`Observaciones: ${acta.observaciones}`, W - 28);
    doc.text(lines, 14, y);
    y += lines.length * 4.5 + 4;
  }

  // ── Firmas ───────────────────────────────────────────────────
  if (y > 220) { doc.addPage(); y = 18; }
  y = Math.max(y, 220);

  doc.setTextColor(30, 41, 59);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.line(14, y, 90, y);
  doc.line(W - 90, y, W - 14, y);
  y += 4;
  doc.text(acta.presidente_nombre || 'Presidente CPHS', 52, y, { align: 'center' });
  doc.text(acta.secretario_nombre || 'Secretario/a CPHS', W - 52, y, { align: 'center' });
  y += 4;
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.text('Presidente CPHS', 52, y, { align: 'center' });
  doc.text('Secretario/a CPHS', W - 52, y, { align: 'center' });

  // ── Pie de página ────────────────────────────────────────────
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Ley 16.744 · DS N°54 · DS N°44 (2024) · CPHS Empresa Retail Calama | Pág. ${i}/${totalPages}`,
      W / 2, doc.internal.pageSize.getHeight() - 6, { align: 'center' }
    );
  }

  doc.save(`CPHS_Acta_${acta.numero_acta}_${acta.fecha_reunion || 'sin-fecha'}.pdf`);
}
