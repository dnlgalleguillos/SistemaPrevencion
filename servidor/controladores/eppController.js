const { db } = require('../config/db');

function obtenerInventario(req, res) {
  const items = db.prepare('SELECT * FROM epp_inventario ORDER BY tipo').all();
  res.json(items);
}

function crearInventario(req, res) {
  const { tipo, descripcion, stock, talla, fecha_vencimiento, es_obligatorio_calama, nota } = req.body;
  const stmt = db.prepare(`
    INSERT INTO epp_inventario (tipo, descripcion, stock, talla, fecha_vencimiento, es_obligatorio_calama, nota)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(tipo, descripcion, stock ?? 0, talla, fecha_vencimiento, es_obligatorio_calama ? 1 : 0, nota);
  res.status(201).json({ id: result.lastInsertRowid });
}

function actualizarInventario(req, res) {
  const { id } = req.params;
  const { tipo, descripcion, stock, talla, fecha_vencimiento, es_obligatorio_calama, nota } = req.body;
  db.prepare(`
    UPDATE epp_inventario
    SET tipo=?, descripcion=?, stock=?, talla=?, fecha_vencimiento=?, es_obligatorio_calama=?, nota=?
    WHERE id=?
  `).run(tipo, descripcion, stock, talla, fecha_vencimiento, es_obligatorio_calama ? 1 : 0, nota, id);
  res.json({ ok: true });
}

function obtenerEntregas(req, res) {
  const entregas = db.prepare('SELECT * FROM epp_entregas ORDER BY fecha_entrega DESC').all();
  res.json(entregas);
}

function crearEntrega(req, res) {
  const {
    trabajador_nombre, trabajador_rut, trabajador_cargo,
    epp_tipo, talla, cantidad, fecha_entrega, fecha_proxima_revision,
  } = req.body;

  const stmt = db.prepare(`
    INSERT INTO epp_entregas
      (trabajador_nombre, trabajador_rut, trabajador_cargo, epp_tipo, talla, cantidad, fecha_entrega, fecha_proxima_revision)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    trabajador_nombre, trabajador_rut, trabajador_cargo,
    epp_tipo, talla, cantidad ?? 1, fecha_entrega, fecha_proxima_revision,
  );

  // Descontar stock
  db.prepare('UPDATE epp_inventario SET stock = MAX(0, stock - ?) WHERE tipo = ?')
    .run(cantidad ?? 1, epp_tipo);

  res.status(201).json({ id: result.lastInsertRowid });
}

function obtenerResumen(req, res) {
  const totalInventario = db.prepare('SELECT COALESCE(SUM(stock), 0) AS total FROM epp_inventario').get().total;

  const hoy = new Date();
  const primerDiaMes = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, '0')}-01`;
  const entregasMes = db.prepare(
    "SELECT COUNT(*) AS total FROM epp_entregas WHERE fecha_entrega >= ?",
  ).get(primerDiaMes).total;

  const proxVencer = db.prepare(`
    SELECT COUNT(*) AS total FROM epp_inventario
    WHERE fecha_vencimiento IS NOT NULL
      AND fecha_vencimiento != 'N/A'
      AND date(fecha_vencimiento || '-01') <= date('now', '+3 months')
      AND date(fecha_vencimiento || '-01') >= date('now')
  `).get().total;

  const sinEPP = db.prepare("SELECT COUNT(*) AS total FROM epp_entregas WHERE estado != 'vigente'").get().total;

  res.json({ totalInventario, entregasMes, proxVencer, sinEPP });
}

module.exports = { obtenerInventario, crearInventario, actualizarInventario, obtenerEntregas, crearEntrega, obtenerResumen };
