// ============================================================
// Constantes compartidas del dominio de Inspecciones de Seguridad
// ============================================================

const SECTORES = [
  'Bodega y andén de carga',
  'Sala de venta',
  'Cajas y atención al cliente',
  'Sala de máquinas y tableros eléctricos',
  'Baños y camarines',
  'Zona de residuos y compactadora',
  'Escaleras mecánicas',
  'Estacionamiento y accesos',
];

const TIPOS_INSPECCION = [
  { valor: 'planeada', etiqueta: 'Planeada' },
  { valor: 'no_planeada', etiqueta: 'No planeada' },
  { valor: 'seguimiento', etiqueta: 'De seguimiento' },
];

const NIVELES_RIESGO = [
  {
    valor: 'critico',
    etiqueta: 'Crítico',
    descripcion: 'Riesgo de accidente grave o fatal, detención inmediata.',
    plazoDias: 0,
  },
  {
    valor: 'importante',
    etiqueta: 'Importante',
    descripcion: 'Riesgo de accidente con lesión, corrección en 48 horas.',
    plazoDias: 2,
  },
  {
    valor: 'menor',
    etiqueta: 'Menor',
    descripcion: 'Condición subestándar sin lesión inmediata, corrección en 7 días.',
    plazoDias: 7,
  },
];

const NORMATIVAS = ['DS 44', 'DS 594', 'DS 76', 'Ley 16.744', 'Reglamento interno'];

const ESTADOS_INSPECCION = ['programada', 'borrador', 'finalizada'];
const ESTADOS_HALLAZGO = ['abierto', 'en_proceso', 'cerrado'];

// ============================================================
// Módulo 2: Gestión de Accidentes e Incidentes
// (SECTORES se reutiliza del módulo de Inspecciones)
// ============================================================

const TIPOS_EVENTO = [
  { valor: 'accidente', etiqueta: 'Accidente con lesión', icono: '🔴', color: '#ef4444' },
  { valor: 'incidente', etiqueta: 'Incidente peligroso', icono: '🟠', color: '#f97316' },
  { valor: 'casi_accidente', etiqueta: 'Casi accidente', icono: '🟡', color: '#eab308' },
  { valor: 'enfermedad_profesional', etiqueta: 'Enfermedad profesional', icono: '🔵', color: '#8b5cf6' },
];

const ESTADOS_ACCIDENTE = ['abierto', 'investigado', 'cerrado'];
const ESTADOS_ACCION_CORRECTIVA = ['abierta', 'en_proceso', 'cerrada'];
const METODOS_INVESTIGACION = ['5_porques', 'ishikawa'];

const RAMAS_ISHIKAWA = [
  { clave: 'ishikawa_mano_obra', etiqueta: 'Mano de obra', color: '#ef4444' },
  { clave: 'ishikawa_maquina', etiqueta: 'Máquina', color: '#3b82f6' },
  { clave: 'ishikawa_metodo', etiqueta: 'Método', color: '#22c55e' },
  { clave: 'ishikawa_material', etiqueta: 'Material', color: '#eab308' },
  { clave: 'ishikawa_medio_ambiente', etiqueta: 'Medio ambiente', color: '#f97316' },
  { clave: 'ishikawa_medicion', etiqueta: 'Medición', color: '#a855f7' },
];

// Bases para los indicadores DS 67 (ajustables a la dotación real del mall)
const INDICADORES_DS67 = {
  trabajadoresPromedio: 45,
  horasTrabajadasMes: 7200,
  // Metas mensuales de referencia para el semáforo de la Pantalla E
  metaTasaAccidentabilidad: 3, // %
  metaIndiceFrecuencia: 15,
  metaIndiceGravedad: 100,
};

module.exports = {
  SECTORES,
  TIPOS_INSPECCION,
  NIVELES_RIESGO,
  NORMATIVAS,
  ESTADOS_INSPECCION,
  ESTADOS_HALLAZGO,
  TIPOS_EVENTO,
  ESTADOS_ACCIDENTE,
  ESTADOS_ACCION_CORRECTIVA,
  METODOS_INVESTIGACION,
  RAMAS_ISHIKAWA,
  INDICADORES_DS67,
};
