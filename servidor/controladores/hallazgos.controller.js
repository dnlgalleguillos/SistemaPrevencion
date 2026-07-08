// ============================================================
// Controlador: Hallazgos
// ============================================================
const path = require('path');
const HallazgoModel = require('../modelos/hallazgo.model');

// Convierte la ruta absoluta del archivo subido en una URL pública /uploads/...
function obtenerRutaPublica(file) {
  if (!file) return null;
  const carpeta = file.destination.includes('cierres') ? 'cierres' : 'hallazgos';
  return `/uploads/${carpeta}/${file.filename}`;
}

// GET /api/hallazgos - lista con filtros opcionales
function listar(req, res) {
  const filtros = {
    nivelRiesgo: req.query.nivelRiesgo,
    sector: req.query.sector,
    responsable: req.query.responsable,
    estado: req.query.estado,
    vencidos: req.query.vencidos,
  };
  res.json(HallazgoModel.listar(filtros));
}

// GET /api/hallazgos/:id
function obtenerPorId(req, res) {
  const hallazgo = HallazgoModel.obtenerPorId(req.params.id);
  if (!hallazgo) return res.status(404).json({ error: 'Hallazgo no encontrado.' });
  res.json(hallazgo);
}

// POST /api/inspecciones/:inspeccionId/hallazgos - agrega un hallazgo a una inspección (con foto opcional)
function crear(req, res) {
  const datos = { ...req.body, inspeccion_id: req.params.inspeccionId };
  if (!datos.descripcion || !datos.nivel_riesgo || !datos.area_responsable || !datos.responsable_nombre || !datos.plazo_correccion) {
    return res.status(400).json({ error: 'Faltan campos obligatorios del hallazgo.' });
  }
  datos.foto_path = obtenerRutaPublica(req.file);
  const id = HallazgoModel.crear(datos);
  res.status(201).json(HallazgoModel.obtenerPorId(id));
}

// PUT /api/hallazgos/:id - edición general (descripción, estado, plazo, etc.)
function actualizar(req, res) {
  const datos = { ...req.body };
  datos.foto_path = obtenerRutaPublica(req.file);
  HallazgoModel.actualizar(req.params.id, datos);
  res.json(HallazgoModel.obtenerPorId(req.params.id));
}

// PUT /api/hallazgos/:id/cerrar - cierre con acción correctiva y evidencia fotográfica
function cerrar(req, res) {
  const { accion_correctiva, fecha_cierre } = req.body;
  if (!accion_correctiva || !fecha_cierre) {
    return res.status(400).json({ error: 'Debe indicar la acción correctiva y la fecha real de cierre.' });
  }
  HallazgoModel.cerrar(req.params.id, {
    accion_correctiva,
    fecha_cierre,
    foto_cierre_path: obtenerRutaPublica(req.file),
  });
  res.json(HallazgoModel.obtenerPorId(req.params.id));
}

function eliminar(req, res) {
  HallazgoModel.eliminar(req.params.id);
  res.status(204).send();
}

// GET /api/hallazgos/utilidades/responsables
function listarResponsables(req, res) {
  res.json(HallazgoModel.listarResponsables());
}

module.exports = { listar, obtenerPorId, crear, actualizar, cerrar, eliminar, listarResponsables };
