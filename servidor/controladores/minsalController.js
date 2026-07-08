const { db } = require('../config/db');

function obtenerProtocolos(req, res) {
  const protocolos = db.prepare('SELECT * FROM minsal_protocolos ORDER BY id').all();
  res.json(protocolos);
}

function actualizarProtocolo(req, res) {
  const { id } = req.params;
  const { estado, ultima_aplicacion, proxima_aplicacion, trabajadores_expuestos, observaciones } = req.body;
  db.prepare(`
    UPDATE minsal_protocolos
    SET estado=?, ultima_aplicacion=?, proxima_aplicacion=?, trabajadores_expuestos=?, observaciones=?
    WHERE id=?
  `).run(estado, ultima_aplicacion, proxima_aplicacion, trabajadores_expuestos, observaciones, id);
  res.json({ ok: true });
}

function obtenerEvaluaciones(req, res) {
  const { protocolo_id } = req.query;
  const base = `
    SELECT e.*, p.codigo, p.nombre AS protocolo_nombre
    FROM minsal_evaluaciones e
    JOIN minsal_protocolos p ON p.id = e.protocolo_id
  `;
  const evaluaciones = protocolo_id
    ? db.prepare(base + ' WHERE e.protocolo_id = ? ORDER BY e.fecha_evaluacion DESC').all(protocolo_id)
    : db.prepare(base + ' ORDER BY e.fecha_evaluacion DESC').all();
  res.json(evaluaciones);
}

function crearEvaluacion(req, res) {
  const { protocolo_id, trabajador_nombre, trabajador_rut, fecha_evaluacion, resultado, observaciones } = req.body;
  const stmt = db.prepare(`
    INSERT INTO minsal_evaluaciones (protocolo_id, trabajador_nombre, trabajador_rut, fecha_evaluacion, resultado, observaciones)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(protocolo_id, trabajador_nombre, trabajador_rut, fecha_evaluacion, resultado, observaciones);
  res.status(201).json({ id: result.lastInsertRowid });
}

module.exports = { obtenerProtocolos, actualizarProtocolo, obtenerEvaluaciones, crearEvaluacion };
