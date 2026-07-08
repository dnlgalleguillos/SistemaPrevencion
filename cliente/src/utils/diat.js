// ============================================================
// Generación de PDF oficial DIAT / DIEP (Módulo 2: Accidentes)
// Documento independiente del informe de inspecciones (utils/pdf.js)
// ============================================================
import { jsPDF } from 'jspdf';
import { formatFecha } from './fechas';

const NOMBRE_TIENDA = 'Gestión de Seguridad';

function dibujarEncabezado(doc, tipo) {
  doc.setFillColor(31, 77, 44);
  doc.rect(0, 0, 210, 26, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(13);
  doc.setFont(undefined, 'bold');
  doc.text(
    tipo === 'DIEP'
      ? 'Declaración Individual de Enfermedad Profesional (DIEP)'
      : 'Declaración Individual de Accidente del Trabajo (DIAT)',
    12,
    12
  );
  doc.setFontSize(9.5);
  doc.setFont(undefined, 'normal');
  doc.text(NOMBRE_TIENDA, 12, 19);

  doc.setFontSize(8.5);
  doc.text(`Fecha del documento: ${formatFecha(new Date().toISOString().slice(0, 10))}`, 198, 12, { align: 'right' });

  doc.setTextColor(0, 0, 0);
}

function dibujarSeccion(doc, y, titulo, filas) {
  doc.setFillColor(238, 245, 240);
  doc.rect(12, y, 186, 6, 'F');
  doc.setFontSize(9.5);
  doc.setFont(undefined, 'bold');
  doc.setTextColor(31, 77, 44);
  doc.text(titulo, 14, y + 4.2);
  doc.setTextColor(0, 0, 0);

  let yActual = y + 11;
  doc.setFont(undefined, 'normal');
  doc.setFontSize(9.5);
  filas.forEach(([etiqueta, valor]) => {
    doc.setFont(undefined, 'bold');
    doc.text(`${etiqueta}:`, 14, yActual);
    doc.setFont(undefined, 'normal');
    const texto = doc.splitTextToSize(valor || '-', 140);
    doc.text(texto, 60, yActual);
    yActual += 6 * Math.max(texto.length, 1);
  });
  return yActual + 4;
}

function obtenerFormatoImagen(base64) {
  return base64?.startsWith('data:image/png') ? 'PNG' : 'JPEG';
}

// Genera y descarga el PDF de la DIAT (accidente) o DIEP (enfermedad profesional)
export function generarDIAT_DIEP({ tipo, empleador, trabajador, evento, diagnostico, firmaBase64 }) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  dibujarEncabezado(doc, tipo);

  let y = 34;
  y = dibujarSeccion(doc, y, '1. Datos del empleador', [
    ['Razón social', empleador.razonSocial],
    ['RUT empresa', empleador.rut],
    ['Dirección', empleador.direccion],
    ['Actividad económica', empleador.actividadEconomica],
  ]);

  y = dibujarSeccion(doc, y, `2. Datos del trabajador ${tipo === 'DIEP' ? 'afectado' : 'accidentado'}`, [
    ['Nombre completo', trabajador.trabajador_nombre],
    ['RUT', trabajador.trabajador_rut],
    ['Cargo', trabajador.trabajador_cargo],
    ['Tipo de contrato', trabajador.es_contratista ? `Contratista (${trabajador.empresa_contratista || 'sin empresa indicada'})` : 'Personal propio'],
  ]);

  y = dibujarSeccion(doc, y, tipo === 'DIEP' ? '3. Datos de la enfermedad profesional' : '3. Datos del accidente', [
    ['Fecha', formatFecha(evento.fecha)],
    ['Hora', evento.hora],
    ['Sector de ocurrencia', evento.sector_ocurrencia],
    ['Descripción del hecho', evento.descripcion_hecho],
    ['Atención médica recibida', evento.atencion_medica || 'No registrada'],
  ]);

  y = dibujarSeccion(doc, y, '4. Diagnóstico', [['Diagnóstico médico', diagnostico]]);

  let yFirma = y + 10;
  const altoPagina = doc.internal.pageSize.getHeight();
  if (yFirma > altoPagina - 35) {
    doc.addPage();
    yFirma = 25;
  }

  if (firmaBase64) {
    doc.addImage(firmaBase64, obtenerFormatoImagen(firmaBase64), 12, yFirma - 12, 45, 18);
  }
  doc.setDrawColor(0, 0, 0);
  doc.line(12, yFirma + 8, 70, yFirma + 8);
  doc.setFontSize(8.5);
  doc.text('Firma del Prevencionista de Riesgos', 12, yFirma + 13);

  const totalPaginas = doc.internal.getNumberOfPages();
  for (let pagina = 1; pagina <= totalPaginas; pagina += 1) {
    doc.setPage(pagina);
    doc.setFontSize(7.5);
    doc.setTextColor(120, 120, 120);
    doc.text(`Página ${pagina} de ${totalPaginas}`, 198, altoPagina - 8, { align: 'right' });
    doc.setTextColor(0, 0, 0);
  }

  doc.save(`${tipo.toLowerCase()}_${trabajador.trabajador_nombre.replace(/\s+/g, '_')}_${evento.fecha}.pdf`);
}
