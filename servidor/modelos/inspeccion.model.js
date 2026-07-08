// ============================================================
// Modelo de datos: Inspecciones
// ============================================================
const { db } = require('../config/db');

// Construye dinámicamente la cláusula WHERE según los filtros recibidos
function construirFiltros(filtros = {}) {
  const condiciones = [];
  const parametros = {};

  if (filtros.fechaDesde) {
    condiciones.push('i.fecha >= @fechaDesde');
    parametros.fechaDesde = filtros.fechaDesde;
  }
  if (filtros.fechaHasta) {
    condiciones.push('i.fecha <= @fechaHasta');
    parametros.fechaHasta = filtros.fechaHasta;
  }
  if (filtros.sector) {
    condiciones.push('i.sector = @sector');
    parametros.sector = filtros.sector;
  }
  if (filtros.inspector) {
    condiciones.push('i.inspector_nombre = @inspector');
    parametros.inspector = filtros.inspector;
  }
  if (filtros.estado) {
    condiciones.push('i.estado = @estado');
    parametros.estado = filtros.estado;
  }

  const clausula = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
  return { clausula, parametros };
}

// Lista inspecciones con datos agregados de sus hallazgos (para tabla y filtros)
function listar(filtros = {}) {
  const { clausula, parametros } = construirFiltros(filtros);

  let sql = `
    SELECT
      i.*,
      COUNT(h.id) AS total_hallazgos,
      SUM(CASE WHEN h.nivel_riesgo = 'critico' AND h.estado != 'cerrado' THEN 1 ELSE 0 END) AS criticos_abiertos,
      SUM(CASE WHEN h.estado != 'cerrado' THEN 1 ELSE 0 END) AS hallazgos_abiertos
    FROM inspecciones i
    LEFT JOIN hallazgos h ON h.inspeccion_id = i.id
    ${clausula}
    GROUP BY i.id
    ORDER BY i.fecha DESC, i.hora DESC
  `;

  let filas = db.prepare(sql).all(parametros);

  // Filtro por estado de avance (con hallazgos abiertos / cerrada), distinto al estado de la inspección
  if (filtros.estadoAvance === 'con_abiertos') {
    filas = filas.filter((f) => f.hallazgos_abiertos > 0);
  } else if (filtros.estadoAvance === 'cerrada') {
    filas = filas.filter((f) => f.total_hallazgos > 0 && f.hallazgos_abiertos === 0);
  }

  return filas;
}

function obtenerPorId(id) {
  const inspeccion = db.prepare('SELECT * FROM inspecciones WHERE id = ?').get(id);
  if (!inspeccion) return null;

  const hallazgos = db
    .prepare('SELECT * FROM hallazgos WHERE inspeccion_id = ? ORDER BY created_at ASC')
    .all(id);

  return { ...inspeccion, hallazgos };
}

function crear(datos) {
  const resultado = db
    .prepare(`
      INSERT INTO inspecciones (fecha, hora, sector, tipo, inspector_nombre, observaciones, firma_inspector, estado)
      VALUES (@fecha, @hora, @sector, @tipo, @inspector_nombre, @observaciones, @firma_inspector, @estado)
    `)
    .run({
      fecha: datos.fecha,
      hora: datos.hora,
      sector: datos.sector,
      tipo: datos.tipo,
      inspector_nombre: datos.inspector_nombre,
      observaciones: datos.observaciones || null,
      firma_inspector: datos.firma_inspector || null,
      estado: datos.estado || 'borrador',
    });

  return resultado.lastInsertRowid;
}

function actualizar(id, datos) {
  db.prepare(`
    UPDATE inspecciones
    SET fecha = @fecha, hora = @hora, sector = @sector, tipo = @tipo,
        inspector_nombre = @inspector_nombre, observaciones = @observaciones,
        firma_inspector = @firma_inspector, estado = @estado
    WHERE id = @id
  `).run({
    id,
    fecha: datos.fecha,
    hora: datos.hora,
    sector: datos.sector,
    tipo: datos.tipo,
    inspector_nombre: datos.inspector_nombre,
    observaciones: datos.observaciones || null,
    firma_inspector: datos.firma_inspector || null,
    estado: datos.estado,
  });
}

function eliminar(id) {
  db.prepare('DELETE FROM inspecciones WHERE id = ?').run(id);
}

// Contador del mes: inspecciones realizadas (finalizadas) vs programadas en el mes actual
function contarDelMes() {
  const realizadas = db
    .prepare(`
      SELECT COUNT(*) AS total FROM inspecciones
      WHERE estado = 'finalizada' AND strftime('%Y-%m', fecha) = strftime('%Y-%m', 'now', 'localtime')
    `)
    .get().total;

  const programadas = db
    .prepare(`
      SELECT COUNT(*) AS total FROM inspecciones
      WHERE estado IN ('programada', 'borrador') AND strftime('%Y-%m', fecha) = strftime('%Y-%m', 'now', 'localtime')
    `)
    .get().total;

  return { realizadas, programadas };
}

// Próximas inspecciones programadas dentro de los próximos 7 días
function proximasEstaSemana() {
  return db
    .prepare(`
      SELECT * FROM inspecciones
      WHERE estado = 'programada'
        AND fecha BETWEEN date('now', 'localtime') AND date('now', 'localtime', '+7 days')
      ORDER BY fecha ASC, hora ASC
      LIMIT 5
    `)
    .all();
}

// Próximas inspecciones en un rango configurable de días
function proximasEnRango(dias = 7, limite = 10) {
  return db
    .prepare(`
      SELECT * FROM inspecciones
      WHERE estado = 'programada'
        AND fecha BETWEEN date('now', 'localtime') AND date('now', 'localtime', '+' || ? || ' days')
      ORDER BY fecha ASC, hora ASC
      LIMIT ?
    `)
    .all(dias, limite);
}

// Lista de nombres de inspectores distintos (para el selector de "usuario" y filtros)
function listarInspectores() {
  return db
    .prepare('SELECT DISTINCT inspector_nombre FROM inspecciones ORDER BY inspector_nombre ASC')
    .all()
    .map((fila) => fila.inspector_nombre);
}

module.exports = {
  listar,
  obtenerPorId,
  crear,
  actualizar,
  eliminar,
  contarDelMes,
  proximasEstaSemana,
  proximasEnRango,
  listarInspectores,
};
