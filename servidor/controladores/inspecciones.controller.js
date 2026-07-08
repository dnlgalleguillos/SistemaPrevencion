// ============================================================
// Controlador: Inspecciones
// ============================================================
const InspeccionModel = require('../modelos/inspeccion.model');
const HallazgoModel = require('../modelos/hallazgo.model');

// GET /api/inspecciones - lista con filtros opcionales por query string
function listar(req, res) {
  const filtros = {
    fechaDesde: req.query.fechaDesde,
    fechaHasta: req.query.fechaHasta,
    sector: req.query.sector,
    inspector: req.query.inspector,
    estado: req.query.estado,
    estadoAvance: req.query.estadoAvance, // con_abiertos | cerrada
  };
  const inspecciones = InspeccionModel.listar(filtros);
  res.json(inspecciones);
}

// GET /api/inspecciones/:id - detalle con sus hallazgos
function obtenerPorId(req, res) {
  const inspeccion = InspeccionModel.obtenerPorId(req.params.id);
  if (!inspeccion) {
    return res.status(404).json({ error: 'Inspección no encontrada.' });
  }
  res.json(inspeccion);
}

// POST /api/inspecciones - crea una inspección nueva (borrador, finalizada o programada)
function crear(req, res) {
  const datos = req.body;
  if (!datos.fecha || !datos.hora || !datos.sector || !datos.tipo || !datos.inspector_nombre) {
    return res.status(400).json({ error: 'Faltan campos obligatorios del encabezado de la inspección.' });
  }
  const id = InspeccionModel.crear(datos);
  res.status(201).json(InspeccionModel.obtenerPorId(id));
}

// PUT /api/inspecciones/:id - actualiza una inspección (solo permitido si está en borrador)
function actualizar(req, res) {
  const inspeccion = InspeccionModel.obtenerPorId(req.params.id);
  if (!inspeccion) {
    return res.status(404).json({ error: 'Inspección no encontrada.' });
  }
  if (inspeccion.estado === 'finalizada' && req.body.estado !== 'finalizada') {
    return res.status(400).json({ error: 'No es posible editar una inspección ya finalizada.' });
  }
  InspeccionModel.actualizar(req.params.id, req.body);
  res.json(InspeccionModel.obtenerPorId(req.params.id));
}

// DELETE /api/inspecciones/:id
function eliminar(req, res) {
  InspeccionModel.eliminar(req.params.id);
  res.status(204).send();
}

// GET /api/inspecciones/utilidades/inspectores
function listarInspectores(req, res) {
  res.json(InspeccionModel.listarInspectores());
}

// GET /api/inspecciones/dashboard-resumen
function obtenerDashboardResumen(req, res) {
  try {
    const { db } = require('../config/db');

    const resumenMes = InspeccionModel.contarDelMes();

    const porEstado = db.prepare(`
      SELECT estado, COUNT(*) AS n FROM inspecciones GROUP BY estado
    `).all();

    const porTipo = db.prepare(`
      SELECT tipo, COUNT(*) AS n FROM inspecciones
      WHERE estado = 'finalizada'
      GROUP BY tipo ORDER BY n DESC
    `).all();

    const porInspector = db.prepare(`
      SELECT inspector_nombre AS inspector, COUNT(*) AS n FROM inspecciones
      WHERE estado = 'finalizada'
      GROUP BY inspector_nombre ORDER BY n DESC LIMIT 6
    `).all();

    const hallazgosEstado = db.prepare(`
      SELECT estado, COUNT(*) AS n FROM hallazgos GROUP BY estado
    `).all();

    const vencidos = db.prepare(`
      SELECT COUNT(*) AS n FROM hallazgos
      WHERE estado != 'cerrado' AND plazo_correccion < date('now','localtime')
    `).get().n;

    // Inspecciones finalizadas por mes, últimos 6 meses
    const tendencia = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const mes = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const { n } = db.prepare(
        "SELECT COUNT(*) AS n FROM inspecciones WHERE estado='finalizada' AND strftime('%Y-%m', fecha)=?"
      ).get(mes);
      tendencia.push({ mes, n });
    }

    res.json({ resumenMes, porEstado, porTipo, porInspector, hallazgosEstado, vencidos, tendencia });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

// GET /api/inspecciones/proximas?dias=7
function obtenerProximas(req, res) {
  try {
    const dias   = Math.min(parseInt(req.query.dias) || 7, 90);
    const limite = dias <= 7 ? 5 : dias <= 15 ? 7 : 10;
    const inspecciones = InspeccionModel.proximasEnRango(dias, limite);
    res.json(inspecciones);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
}

module.exports = { listar, obtenerPorId, crear, actualizar, eliminar, listarInspectores, obtenerProximas, obtenerDashboardResumen };
