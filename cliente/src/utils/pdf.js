// ============================================================
// Generación de informes PDF (jsPDF + jspdf-autotable)
// Usado tanto por el listado de inspecciones (PDF individual)
// como por la pantalla de Informes (PDF general consolidado)
// ============================================================
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatFecha, formatFechaHora } from './fechas';
import { INFO_RIESGO, INFO_ESTADO_HALLAZGO } from './riesgo';

const NOMBRE_TIENDA = 'Gestión de Seguridad';
const NORMATIVA_PIE = 'Normativa aplicable: DS 44, DS 594, DS 76, Ley 16.744 y Reglamento Interno de Orden, Higiene y Seguridad.';

// Descarga una imagen y la convierte a base64 para poder incrustarla en el PDF.
// Si la imagen no se puede cargar (ej. ruta rota), retorna null sin interrumpir el informe.
async function cargarImagenComoBase64(rutaPublica) {
  if (!rutaPublica) return null;
  try {
    const respuesta = await fetch(rutaPublica);
    const blob = await respuesta.blob();
    return await new Promise((resolve, reject) => {
      const lector = new FileReader();
      lector.onloadend = () => resolve(lector.result);
      lector.onerror = reject;
      lector.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

// Detecta el formato real de una imagen en base64 (PNG o JPEG) para que jsPDF la procese bien
function obtenerFormatoImagen(base64) {
  return base64?.startsWith('data:image/png') ? 'PNG' : 'JPEG';
}

// Dibuja el encabezado corporativo (logo placeholder, tienda, fecha del informe)
function dibujarEncabezado(doc, titulo) {
  doc.setFillColor(31, 77, 44); // verde oscuro corporativo
  doc.rect(0, 0, 210, 28, 'F');

  // Placeholder de logo (no se usa marca registrada real)
  doc.setDrawColor(255, 255, 255);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(12, 7, 14, 14, 2, 2, 'F');
  doc.setTextColor(31, 77, 44);
  doc.setFontSize(7);
  doc.text('LOGO', 19, 15, { align: 'center' });

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont(undefined, 'bold');
  doc.text(NOMBRE_TIENDA, 32, 13);
  doc.setFontSize(10);
  doc.setFont(undefined, 'normal');
  doc.text(titulo, 32, 20);

  doc.setFontSize(9);
  doc.text(`Fecha del informe: ${formatFecha(new Date().toISOString().slice(0, 10))}`, 198, 13, { align: 'right' });

  doc.setTextColor(0, 0, 0);
}

// Dibuja el pie de página (normativa aplicable + número de página) en todas las hojas
function dibujarPiePagina(doc) {
  const totalPaginas = doc.internal.getNumberOfPages();
  for (let pagina = 1; pagina <= totalPaginas; pagina += 1) {
    doc.setPage(pagina);
    const alto = doc.internal.pageSize.getHeight();
    doc.setDrawColor(200, 200, 200);
    doc.line(12, alto - 16, 198, alto - 16);
    doc.setFontSize(7.5);
    doc.setTextColor(90, 90, 90);
    doc.text(NORMATIVA_PIE, 12, alto - 11, { maxWidth: 186 });
    doc.text(`Página ${pagina} de ${totalPaginas}`, 198, alto - 6, { align: 'right' });
    doc.setTextColor(0, 0, 0);
  }
}

// Dibuja el resumen ejecutivo: totales de inspecciones, hallazgos por nivel y % de cierre
function dibujarResumenEjecutivo(doc, y, { totalInspecciones, hallazgos }) {
  const totalHallazgos = hallazgos.length;
  const cerrados = hallazgos.filter((h) => h.estado === 'cerrado').length;
  const porcentajeCierre = totalHallazgos > 0 ? Math.round((cerrados / totalHallazgos) * 100) : 0;
  const conteoPorRiesgo = { critico: 0, importante: 0, menor: 0 };
  hallazgos.forEach((h) => { conteoPorRiesgo[h.nivel_riesgo] = (conteoPorRiesgo[h.nivel_riesgo] || 0) + 1; });

  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text('Resumen ejecutivo', 12, y);
  doc.setFont(undefined, 'normal');
  doc.setFontSize(9.5);

  const filaY = y + 7;
  const tarjetas = [
    { etiqueta: 'Inspecciones', valor: totalInspecciones },
    { etiqueta: 'Hallazgos totales', valor: totalHallazgos },
    { etiqueta: 'Críticos', valor: conteoPorRiesgo.critico },
    { etiqueta: 'Importantes', valor: conteoPorRiesgo.importante },
    { etiqueta: 'Menores', valor: conteoPorRiesgo.menor },
    { etiqueta: '% de cierre', valor: `${porcentajeCierre}%` },
  ];

  const anchoTarjeta = 31;
  tarjetas.forEach((tarjeta, indice) => {
    const x = 12 + indice * anchoTarjeta;
    doc.setDrawColor(31, 77, 44);
    doc.roundedRect(x, filaY, anchoTarjeta - 2, 16, 1.5, 1.5);
    doc.setFontSize(11);
    doc.setFont(undefined, 'bold');
    doc.text(String(tarjeta.valor), x + (anchoTarjeta - 2) / 2, filaY + 7, { align: 'center' });
    doc.setFontSize(7);
    doc.setFont(undefined, 'normal');
    doc.text(tarjeta.etiqueta, x + (anchoTarjeta - 2) / 2, filaY + 12.5, { align: 'center' });
  });

  return filaY + 22;
}

// Construye la tabla de hallazgos con foto incluida y dibuja firma + descarga el PDF final
async function construirYDescargarInforme({ nombreArchivo, titulo, datosCabecera, totalInspecciones, hallazgos, firmaBase64, mostrarColumnaSector }) {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });

  dibujarEncabezado(doc, titulo);

  let y = 36;
  doc.setFontSize(9.5);
  datosCabecera.forEach((linea) => {
    doc.text(linea, 12, y);
    y += 5;
  });

  y = dibujarResumenEjecutivo(doc, y + 2, { totalInspecciones, hallazgos });

  // Precarga todas las fotos de hallazgos como base64 para poder incrustarlas en la tabla
  const fotosBase64 = await Promise.all(hallazgos.map((h) => cargarImagenComoBase64(h.foto_path)));

  const columnas = [
    { header: 'Foto', dataKey: 'foto' },
    ...(mostrarColumnaSector ? [{ header: 'Sector', dataKey: 'sector' }] : []),
    { header: 'Descripción', dataKey: 'descripcion' },
    { header: 'Nivel', dataKey: 'nivel' },
    { header: 'Responsable', dataKey: 'responsable' },
    { header: 'Plazo', dataKey: 'plazo' },
    { header: 'Estado', dataKey: 'estado' },
  ];

  const filas = hallazgos.map((h) => ({
    foto: '',
    sector: h.sector || '',
    descripcion: h.descripcion,
    nivel: INFO_RIESGO[h.nivel_riesgo]?.etiqueta || h.nivel_riesgo,
    responsable: `${h.responsable_nombre}\n(${h.area_responsable})`,
    plazo: formatFecha(h.plazo_correccion),
    estado: INFO_ESTADO_HALLAZGO[h.estado]?.etiqueta || h.estado,
  }));

  autoTable(doc, {
    startY: y,
    columns: columnas,
    body: filas,
    margin: { left: 12, right: 12, bottom: 20 },
    styles: { fontSize: 8, valign: 'middle', cellPadding: 1.5 },
    headStyles: { fillColor: [31, 77, 44], textColor: 255 },
    columnStyles: { foto: { cellWidth: 20, minCellHeight: 18 } },
    didDrawCell: (datos) => {
      if (datos.section === 'body' && datos.column.dataKey === 'foto') {
        const base64 = fotosBase64[datos.row.index];
        if (base64) {
          const tamano = 14;
          doc.addImage(
            base64,
            obtenerFormatoImagen(base64),
            datos.cell.x + (datos.cell.width - tamano) / 2,
            datos.cell.y + (datos.cell.height - tamano) / 2,
            tamano,
            tamano
          );
        }
      }
    },
  });

  // Firma del prevencionista al pie del informe
  let yFirma = doc.lastAutoTable.finalY + 14;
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

  dibujarPiePagina(doc);
  doc.save(nombreArchivo);
}

// PDF de una inspección individual (acción "Generar PDF" del listado)
export async function generarPDFInspeccion(inspeccion) {
  const datosCabecera = [
    `N° de inspección: ${inspeccion.id}`,
    `Fecha y hora: ${formatFechaHora(inspeccion.fecha, inspeccion.hora)}`,
    `Sector: ${inspeccion.sector}`,
    `Inspector: ${inspeccion.inspector_nombre}`,
    inspeccion.observaciones ? `Observaciones: ${inspeccion.observaciones}` : null,
  ].filter(Boolean);

  await construirYDescargarInforme({
    nombreArchivo: `inspeccion_${inspeccion.id}_${inspeccion.fecha}.pdf`,
    titulo: `Informe de Inspección de Seguridad N° ${inspeccion.id}`,
    datosCabecera,
    totalInspecciones: 1,
    hallazgos: inspeccion.hallazgos || [],
    firmaBase64: inspeccion.firma_inspector,
    mostrarColumnaSector: false,
  });
}

// PDF general consolidado (Pantalla 5 - Informes)
export async function generarPDFInformeGeneral({ inspecciones, hallazgos, descripcionPeriodo }) {
  const datosCabecera = [descripcionPeriodo].filter(Boolean);

  await construirYDescargarInforme({
    nombreArchivo: `informe_general_inspecciones_${new Date().toISOString().slice(0, 10)}.pdf`,
    titulo: 'Informe General de Inspecciones de Seguridad',
    datosCabecera,
    totalInspecciones: inspecciones.length,
    hallazgos,
    firmaBase64: null,
    mostrarColumnaSector: true,
  });
}
