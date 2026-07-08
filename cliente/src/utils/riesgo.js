// ============================================================
// Mapeo visual de los niveles de riesgo
// Crítico: rojo | Importante: amarillo | Menor: verde
// ============================================================

export const INFO_RIESGO = {
  critico: {
    etiqueta: 'Crítico',
    descripcion: 'Riesgo de accidente grave o fatal, detención inmediata.',
    badge: 'bg-red-100 text-red-800',
    tarjeta: 'border-red-500 bg-red-50 dark:bg-red-900/20',
    texto: 'text-red-700 dark:text-red-300',
  },
  importante: {
    etiqueta: 'Importante',
    descripcion: 'Riesgo de accidente con lesión, corrección en 48 horas.',
    badge: 'bg-amber-100 text-amber-800',
    tarjeta: 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20',
    texto: 'text-yellow-700 dark:text-yellow-300',
  },
  menor: {
    etiqueta: 'Menor',
    descripcion: 'Condición subestándar sin lesión inmediata, corrección en 7 días.',
    badge: 'bg-green-100 text-green-800',
    tarjeta: 'border-green-500 bg-green-50 dark:bg-green-900/20',
    texto: 'text-green-700 dark:text-green-300',
  },
};

export const INFO_ESTADO_HALLAZGO = {
  abierto: { etiqueta: 'Abierto', clase: 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300' },
  en_proceso: { etiqueta: 'En proceso', clase: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300' },
  cerrado: { etiqueta: 'Cerrado', clase: 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300' },
};

export const INFO_ESTADO_INSPECCION = {
  programada: { etiqueta: 'Programada', clase: 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300' },
  borrador: { etiqueta: 'Borrador', clase: 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200' },
  finalizada: { etiqueta: 'Finalizada', clase: 'bg-marca-100 text-marca-700 dark:bg-marca-800 dark:text-marca-100' },
};
