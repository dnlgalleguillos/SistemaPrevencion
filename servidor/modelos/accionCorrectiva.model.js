// ============================================================
// Modelo de datos: Acciones Correctivas (derivadas de un accidente)
// ============================================================
const { db } = require('../config/db');

function listarPorAccidente(accidenteId) {
  return db
    .prepare('SELECT * FROM acciones_correctivas WHERE accidente_id = ? ORDER BY created_at ASC')
    .all(accidenteId);
}

function obtenerPorId(id) {
  return db.prepare('SELECT * FROM acciones_correctivas WHERE id = ?').get(id);
}

function crear(accidenteId, datos) {
  const resultado = db
    .prepare(`
      INSERT INTO acciones_correctivas (accidente_id, descripcion, responsable, plazo, estado)
      VALUES (@accidente_id, @descripcion, @responsable, @plazo, @estado)
    `)
    .run({
      accidente_id: accidenteId,
      descripcion: datos.descripcion,
      responsable: datos.responsable,
      plazo: datos.plazo,
      estado: datos.estado || 'abierta',
    });

  return resultado.lastInsertRowid;
}

function actualizar(id, datos) {
  db.prepare(`
    UPDATE acciones_correctivas
    SET descripcion = COALESCE(@descripcion, descripcion),
        responsable = COALESCE(@responsable, responsable),
        plazo = COALESCE(@plazo, plazo),
        estado = COALESCE(@estado, estado),
        evidencia_cierre = COALESCE(@evidencia_cierre, evidencia_cierre),
        fecha_cierre = COALESCE(@fecha_cierre, fecha_cierre)
    WHERE id = @id
  `).run({
    id,
    descripcion: datos.descripcion || null,
    responsable: datos.responsable || null,
    plazo: datos.plazo || null,
    estado: datos.estado || null,
    evidencia_cierre: datos.evidencia_cierre || null,
    fecha_cierre: datos.fecha_cierre || null,
  });
}

function eliminar(id) {
  db.prepare('DELETE FROM acciones_correctivas WHERE id = ?').run(id);
}

module.exports = { listarPorAccidente, obtenerPorId, crear, actualizar, eliminar };
