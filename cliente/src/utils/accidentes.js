// ============================================================
// Mapeo visual del dominio de Accidentes e Incidentes (Módulo 2)
// ============================================================
import { calcularSemaforo } from './semaforo';

export const INFO_TIPO_EVENTO = {
  accidente: {
    etiqueta: 'Accidente con lesión',
    icono: '🔴',
    color: '#ef4444',
    badge: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300',
    boton: 'border-red-500 bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-300',
  },
  incidente: {
    etiqueta: 'Incidente peligroso',
    icono: '🟠',
    color: '#f97316',
    badge: 'bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300',
    boton: 'border-orange-500 bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-300',
  },
  casi_accidente: {
    etiqueta: 'Casi accidente',
    icono: '🟡',
    color: '#eab308',
    badge: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300',
    boton: 'border-yellow-500 bg-yellow-50 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-300',
  },
  enfermedad_profesional: {
    etiqueta: 'Enfermedad profesional',
    icono: '🔵',
    color: '#8b5cf6',
    badge: 'bg-violet-100 text-violet-700 dark:bg-violet-900/40 dark:text-violet-300',
    boton: 'border-violet-500 bg-violet-50 text-violet-700 dark:bg-violet-900/20 dark:text-violet-300',
  },
};

export const INFO_ESTADO_ACCIDENTE = {
  abierto: { etiqueta: 'Abierto', clase: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300' },
  investigado: { etiqueta: 'Investigado', clase: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300' },
  cerrado: { etiqueta: 'Cerrado', clase: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300' },
};

export const INFO_ESTADO_ACCION = {
  abierta: { etiqueta: 'Abierta', clase: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300' },
  en_proceso: { etiqueta: 'En proceso', clase: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300' },
  cerrada: { etiqueta: 'Cerrada', clase: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300' },
};

// Reutiliza la lógica de semáforo de plazos de hallazgos; las acciones
// correctivas usan el estado "cerrada" en vez de "cerrado".
export function calcularSemaforoAccion(plazo, estado) {
  return calcularSemaforo(plazo, estado === 'cerrada' ? 'cerrado' : estado);
}

// Semáforo de cumplimiento de metas DS 67 (🟢 bajo meta, 🟡 cerca, 🔴 sobre meta)
export const INFO_SEMAFORO_META = {
  verde: { etiqueta: 'Bajo la meta', icono: '🟢', clase: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300' },
  amarillo: { etiqueta: 'Cerca de la meta', icono: '🟡', clase: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300' },
  rojo: { etiqueta: 'Sobre la meta', icono: '🔴', clase: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300' },
};

const NOMBRES_MES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

// Formatea "2026-06" a "Jun 2026" para ejes de gráficos y tablas
export function formatMesCorto(mesIso) {
  if (!mesIso) return '-';
  const [anio, mes] = mesIso.split('-');
  return `${NOMBRES_MES[Number(mes) - 1]} ${anio}`;
}

// Exporta un arreglo de filas a un archivo .xls que Excel abre nativamente,
// sin depender de librerías externas de planillas.
export function exportarTablaExcel(filas, columnas, nombreArchivo) {
  const encabezado = columnas.map((c) => `<th>${c.etiqueta}</th>`).join('');
  const cuerpo = filas
    .map((fila) => `<tr>${columnas.map((c) => `<td>${fila[c.clave] ?? ''}</td>`).join('')}</tr>`)
    .join('');
  const html = `<table border="1"><thead><tr>${encabezado}</tr></thead><tbody>${cuerpo}</tbody></table>`;
  const blob = new Blob(['﻿', html], { type: 'application/vnd.ms-excel' });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreArchivo;
  enlace.click();
  URL.revokeObjectURL(url);
}
