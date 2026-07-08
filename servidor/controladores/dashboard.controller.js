// ============================================================
// Controlador: Dashboard
// Agrega la información de inspecciones y hallazgos para
// la pantalla principal del módulo
// ============================================================
const InspeccionModel = require('../modelos/inspeccion.model');
const HallazgoModel = require('../modelos/hallazgo.model');
const { db } = require('../config/db');

// GET /api/dashboard/resumen
function obtenerResumen(req, res) {
  res.json({
    inspeccionesDelMes: InspeccionModel.contarDelMes(),
    hallazgosPorRiesgo: HallazgoModel.contarPorRiesgo(),
    hallazgosPorSector: HallazgoModel.contarPorSector(),
    hallazgosMasAntiguos: HallazgoModel.antiguosSinCerrar(5),
    proximasInspecciones: InspeccionModel.proximasEstaSemana(),
    totalVencidos: HallazgoModel.contarVencidos(),
  });
}

// GET /api/dashboard/alertas
function obtenerAlertas(req, res) {
  try {
    const hallazgosVencidos = db.prepare(`
      SELECT h.id, h.descripcion, h.nivel_riesgo, h.plazo_correccion, i.sector,
             CAST(julianday('now','localtime') - julianday(h.plazo_correccion) AS INTEGER) AS dias_vencido
      FROM hallazgos h
      JOIN inspecciones i ON i.id = h.inspeccion_id
      WHERE h.estado != 'cerrado' AND h.plazo_correccion < date('now','localtime')
      ORDER BY CASE h.nivel_riesgo WHEN 'critico' THEN 0 WHEN 'importante' THEN 1 ELSE 2 END
      LIMIT 5
    `).all();

    const inspeccionesVencidas = db.prepare(`
      SELECT id, sector, tipo, inspector_nombre, fecha
      FROM inspecciones
      WHERE estado = 'programada' AND fecha < date('now','localtime')
      ORDER BY fecha ASC
      LIMIT 5
    `).all();

    const capsSinAsistencia = db.prepare(`
      SELECT c.id, c.titulo, c.fecha_programada, c.mes
      FROM cap_capacitaciones c
      WHERE c.estado = 'realizada'
        AND NOT EXISTS (SELECT 1 FROM cap_asistencia ca WHERE ca.capacitacion_id = c.id)
      ORDER BY c.fecha_programada DESC
      LIMIT 5
    `).all();

    res.json({ hallazgosVencidos, inspeccionesVencidas, capsSinAsistencia });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

// GET /api/dashboard/tendencia
function obtenerTendencia(req, res) {
  try {
    const now = new Date();
    const meses = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      meses.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    }

    const toMap = (rows) => Object.fromEntries(rows.map((r) => [r.mes, r.n]));

    const inspMap = toMap(db.prepare(
      "SELECT strftime('%Y-%m', fecha) AS mes, COUNT(*) AS n FROM inspecciones WHERE estado='finalizada' GROUP BY mes"
    ).all());

    const accMap = toMap(db.prepare(
      "SELECT strftime('%Y-%m', fecha) AS mes, COUNT(*) AS n FROM accidentes GROUP BY mes"
    ).all());

    const capsMap = toMap(db.prepare(
      "SELECT strftime('%Y-%m', fecha_programada) AS mes, COUNT(*) AS n FROM cap_capacitaciones WHERE estado='realizada' AND fecha_programada IS NOT NULL GROUP BY mes"
    ).all());

    res.json(meses.map((mes) => ({
      mes,
      inspecciones: inspMap[mes] || 0,
      accidentes: accMap[mes] || 0,
      capacitaciones: capsMap[mes] || 0,
    })));
  } catch (e) { res.status(500).json({ error: e.message }); }
}

module.exports = { obtenerResumen, obtenerAlertas, obtenerTendencia };
