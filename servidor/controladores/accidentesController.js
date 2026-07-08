// ============================================================
// Controlador: Accidentes, Investigaciones y Acciones Correctivas
// (Módulo 2: Gestión de Accidentes e Incidentes)
// ============================================================
const AccidenteModel = require('../modelos/accidente.model');
const InvestigacionModel = require('../modelos/investigacion.model');
const AccionCorrectivaModel = require('../modelos/accionCorrectiva.model');

// Convierte los archivos subidos (hasta 4 fotos) en un JSON de rutas públicas
function obtenerRutasPublicas(files) {
  if (!files || files.length === 0) return null;
  return JSON.stringify(files.map((file) => `/uploads/accidentes/${file.filename}`));
}

// GET /api/accidentes - lista con filtros opcionales (tipo, mes, sector, estado)
function listar(req, res) {
  const filtros = {
    tipoEvento: req.query.tipoEvento,
    mes: req.query.mes,
    sector: req.query.sector,
    estado: req.query.estado,
  };
  res.json(AccidenteModel.listar(filtros));
}

// GET /api/accidentes/:id - detalle con investigación y acciones correctivas
function obtenerPorId(req, res) {
  const accidente = AccidenteModel.obtenerPorId(req.params.id);
  if (!accidente) return res.status(404).json({ error: 'Evento no encontrado.' });
  res.json(accidente);
}

// POST /api/accidentes - registra un nuevo evento (con hasta 4 fotos opcionales)
function crear(req, res) {
  const datos = { ...req.body };
  if (!datos.tipo_evento || !datos.fecha || !datos.hora || !datos.sector_ocurrencia ||
      !datos.descripcion_hecho || !datos.trabajador_nombre || !datos.trabajador_rut || !datos.trabajador_cargo) {
    return res.status(400).json({ error: 'Faltan campos obligatorios del evento.' });
  }

  datos.es_contratista = datos.es_contratista === 'true' || datos.es_contratista === true;
  datos.derivacion_mutualidad = datos.derivacion_mutualidad === 'true' || datos.derivacion_mutualidad === true;
  datos.fotos = obtenerRutasPublicas(req.files);

  const id = AccidenteModel.crear(datos);
  res.status(201).json(AccidenteModel.obtenerPorId(id));
}

// PUT /api/accidentes/:id - edición general del evento
function actualizar(req, res) {
  const accidente = AccidenteModel.obtenerPorId(req.params.id);
  if (!accidente) return res.status(404).json({ error: 'Evento no encontrado.' });

  const datos = { ...req.body };
  datos.es_contratista = datos.es_contratista === 'true' || datos.es_contratista === true;
  datos.derivacion_mutualidad = datos.derivacion_mutualidad === 'true' || datos.derivacion_mutualidad === true;
  if (req.files && req.files.length > 0) {
    datos.fotos = obtenerRutasPublicas(req.files);
  }

  AccidenteModel.actualizar(req.params.id, datos);
  res.json(AccidenteModel.obtenerPorId(req.params.id));
}

function eliminar(req, res) {
  AccidenteModel.eliminar(req.params.id);
  res.status(204).send();
}

// GET /api/accidentes/dashboard/resumen - métricas, tendencia y últimos eventos (Pantalla A)
function obtenerResumenDashboard(req, res) {
  res.json(AccidenteModel.resumenDashboard());
}

// GET /api/accidentes/estadisticas/ds67 - indicadores DS 67 con semáforo (Pantalla E)
function obtenerEstadisticasDS67(req, res) {
  res.json(AccidenteModel.estadisticasDS67());
}

// GET /api/accidentes/:id/investigacion
function obtenerInvestigacion(req, res) {
  const accidente = AccidenteModel.obtenerPorId(req.params.id);
  if (!accidente) return res.status(404).json({ error: 'Evento no encontrado.' });
  res.json(InvestigacionModel.obtenerPorAccidenteId(req.params.id));
}

// PUT /api/accidentes/:id/investigacion - guarda progresivamente 5 Porqués e Ishikawa
function guardarInvestigacion(req, res) {
  const accidente = AccidenteModel.obtenerPorId(req.params.id);
  if (!accidente) return res.status(404).json({ error: 'Evento no encontrado.' });

  const investigacion = InvestigacionModel.upsert(req.params.id, req.body);

  // Si ya se identificó la causa raíz y el evento seguía abierto, pasa a "investigado"
  if (investigacion.causa_raiz && accidente.estado === 'abierto') {
    AccidenteModel.actualizarEstado(req.params.id, 'investigado');
  }

  res.json(investigacion);
}

// GET /api/accidentes/:id/acciones
function listarAcciones(req, res) {
  res.json(AccionCorrectivaModel.listarPorAccidente(req.params.id));
}

// POST /api/accidentes/:id/acciones
function crearAccion(req, res) {
  const { descripcion, responsable, plazo } = req.body;
  if (!descripcion || !responsable || !plazo) {
    return res.status(400).json({ error: 'Debe indicar descripción, responsable y plazo de la acción.' });
  }
  const id = AccionCorrectivaModel.crear(req.params.id, req.body);
  res.status(201).json(AccionCorrectivaModel.obtenerPorId(id));
}

// PUT /api/accidentes/acciones/:accionId
function actualizarAccion(req, res) {
  const accion = AccionCorrectivaModel.obtenerPorId(req.params.accionId);
  if (!accion) return res.status(404).json({ error: 'Acción correctiva no encontrada.' });
  AccionCorrectivaModel.actualizar(req.params.accionId, req.body);
  res.json(AccionCorrectivaModel.obtenerPorId(req.params.accionId));
}

// DELETE /api/accidentes/acciones/:accionId
function eliminarAccion(req, res) {
  AccionCorrectivaModel.eliminar(req.params.accionId);
  res.status(204).send();
}

module.exports = {
  listar,
  obtenerPorId,
  crear,
  actualizar,
  eliminar,
  obtenerResumenDashboard,
  obtenerEstadisticasDS67,
  obtenerInvestigacion,
  guardarInvestigacion,
  listarAcciones,
  crearAccion,
  actualizarAccion,
  eliminarAccion,
};
