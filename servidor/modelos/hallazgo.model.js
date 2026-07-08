// ============================================================
// Modelo de datos: Hallazgos
// ============================================================
const { db } = require('../config/db');

const SELECT_BASE = `
  SELECT
    h.*,
    i.sector AS sector,
    i.fecha AS fecha_inspeccion,
    i.inspector_nombre AS inspector_nombre,
    CAST(julianday('now', 'localtime') - julianday(h.created_at) AS INTEGER) AS dias_transcurridos,
    CAST(julianday(h.plazo_correccion) - julianday('now', 'localtime') AS INTEGER) AS dias_para_vencer
  FROM hallazgos h
  INNER JOIN inspecciones i ON i.id = h.inspeccion_id
`;

function construirFiltros(filtros = {}) {
  const condiciones = [];
  const parametros = {};

  if (filtros.nivelRiesgo) {
    condiciones.push('h.nivel_riesgo = @nivelRiesgo');
    parametros.nivelRiesgo = filtros.nivelRiesgo;
  }
  if (filtros.sector) {
    condiciones.push('i.sector = @sector');
    parametros.sector = filtros.sector;
  }
  if (filtros.responsable) {
    condiciones.push('h.responsable_nombre = @responsable');
    parametros.responsable = filtros.responsable;
  }
  if (filtros.estado) {
    condiciones.push('h.estado = @estado');
    parametros.estado = filtros.estado;
  }
  if (filtros.vencidos === 'true' || filtros.vencidos === true) {
    condiciones.push("h.estado != 'cerrado' AND h.plazo_correccion < date('now', 'localtime')");
  }

  const clausula = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
  return { clausula, parametros };
}

// Lista hallazgos con filtros; siempre ordena críticos primero (al tope)
function listar(filtros = {}) {
  const { clausula, parametros } = construirFiltros(filtros);
  const sql = `
    ${SELECT_BASE}
    ${clausula}
    ORDER BY
      CASE h.nivel_riesgo WHEN 'critico' THEN 0 WHEN 'importante' THEN 1 ELSE 2 END ASC,
      CASE h.estado WHEN 'cerrado' THEN 1 ELSE 0 END ASC,
      h.plazo_correccion ASC
  `;
  return db.prepare(sql).all(parametros);
}

function obtenerPorId(id) {
  return db.prepare(`${SELECT_BASE} WHERE h.id = ?`).get(id);
}

function crear(datos) {
  const resultado = db
    .prepare(`
      INSERT INTO hallazgos
        (inspeccion_id, descripcion, nivel_riesgo, foto_path, area_responsable,
         responsable_nombre, plazo_correccion, normativa, estado)
      VALUES
        (@inspeccion_id, @descripcion, @nivel_riesgo, @foto_path, @area_responsable,
         @responsable_nombre, @plazo_correccion, @normativa, @estado)
    `)
    .run({
      inspeccion_id: datos.inspeccion_id,
      descripcion: datos.descripcion,
      nivel_riesgo: datos.nivel_riesgo,
      foto_path: datos.foto_path || null,
      area_responsable: datos.area_responsable,
      responsable_nombre: datos.responsable_nombre,
      plazo_correccion: datos.plazo_correccion,
      normativa: datos.normativa || null,
      estado: datos.estado || 'abierto',
    });

  return resultado.lastInsertRowid;
}

function actualizar(id, datos) {
  db.prepare(`
    UPDATE hallazgos
    SET descripcion = @descripcion, nivel_riesgo = @nivel_riesgo, area_responsable = @area_responsable,
        responsable_nombre = @responsable_nombre, plazo_correccion = @plazo_correccion,
        normativa = @normativa, estado = @estado,
        foto_path = COALESCE(@foto_path, foto_path)
    WHERE id = @id
  `).run({
    id,
    descripcion: datos.descripcion,
    nivel_riesgo: datos.nivel_riesgo,
    area_responsable: datos.area_responsable,
    responsable_nombre: datos.responsable_nombre,
    plazo_correccion: datos.plazo_correccion,
    normativa: datos.normativa || null,
    estado: datos.estado,
    foto_path: datos.foto_path || null,
  });
}

// Cierra un hallazgo registrando la acción correctiva y la evidencia fotográfica
function cerrar(id, datos) {
  db.prepare(`
    UPDATE hallazgos
    SET estado = 'cerrado',
        accion_correctiva = @accion_correctiva,
        foto_cierre_path = @foto_cierre_path,
        fecha_cierre = @fecha_cierre
    WHERE id = @id
  `).run({
    id,
    accion_correctiva: datos.accion_correctiva,
    foto_cierre_path: datos.foto_cierre_path || null,
    fecha_cierre: datos.fecha_cierre,
  });
}

function eliminar(id) {
  db.prepare('DELETE FROM hallazgos WHERE id = ?').run(id);
}

// Conteo de hallazgos activos (no cerrados) agrupados por nivel de riesgo
function contarPorRiesgo() {
  const filas = db
    .prepare(`
      SELECT nivel_riesgo, COUNT(*) AS total
      FROM hallazgos
      WHERE estado != 'cerrado'
      GROUP BY nivel_riesgo
    `)
    .all();

  const conteo = { critico: 0, importante: 0, menor: 0 };
  filas.forEach((fila) => {
    conteo[fila.nivel_riesgo] = fila.total;
  });
  return conteo;
}

// Conteo de hallazgos activos agrupados por sector (para el gráfico de barras)
function contarPorSector() {
  return db
    .prepare(`
      SELECT i.sector AS sector, COUNT(*) AS total
      FROM hallazgos h
      INNER JOIN inspecciones i ON i.id = h.inspeccion_id
      WHERE h.estado != 'cerrado'
      GROUP BY i.sector
      ORDER BY total DESC
    `)
    .all();
}

// Los 5 hallazgos más antiguos que aún no se han cerrado
function antiguosSinCerrar(limite = 5) {
  return db
    .prepare(`
      ${SELECT_BASE}
      WHERE h.estado != 'cerrado'
      ORDER BY h.created_at ASC
      LIMIT ?
    `)
    .all(limite);
}

function contarVencidos() {
  return db
    .prepare(`
      SELECT COUNT(*) AS total FROM hallazgos
      WHERE estado != 'cerrado' AND plazo_correccion < date('now', 'localtime')
    `)
    .get().total;
}

// Lista de nombres de responsables distintos (para el filtro de gestión de hallazgos)
function listarResponsables() {
  return db
    .prepare('SELECT DISTINCT responsable_nombre FROM hallazgos ORDER BY responsable_nombre ASC')
    .all()
    .map((fila) => fila.responsable_nombre);
}

module.exports = {
  listar,
  obtenerPorId,
  crear,
  actualizar,
  cerrar,
  eliminar,
  contarPorRiesgo,
  contarPorSector,
  antiguosSinCerrar,
  contarVencidos,
  listarResponsables,
};
