const path = require('path');
const fs = require('fs');
const { db } = require('../config/db');

// ============================================================
// RIOHS Items
// ============================================================

function obtenerItems(req, res) {
  const items = db.prepare(`
    SELECT ri.*,
           ra.id        AS archivo_id,
           ra.nombre_original,
           ra.url       AS archivo_url,
           ra.tamaño_bytes,
           ra.tipo_mime,
           ra.version   AS archivo_version,
           ra.fecha_vigencia AS fecha_vigencia_archivo,
           ra.created_at AS archivo_created_at
    FROM riohs_items ri
    LEFT JOIN riohs_archivos ra ON ra.item_id = ri.id AND ra.es_actual = 1
    ORDER BY ri.numero
  `).all();
  res.json(items);
}

function actualizarItem(req, res) {
  const { id } = req.params;
  const {
    estado, fecha_actualizacion, fecha_vencimiento,
    url_documento, version, responsable, observaciones,
  } = req.body;
  db.prepare(`
    UPDATE riohs_items
    SET estado = ?,
        fecha_actualizacion = ?,
        fecha_vencimiento = ?,
        url_documento = ?,
        version = ?,
        responsable = ?,
        observaciones = ?,
        updated_at = datetime('now', 'localtime')
    WHERE id = ?
  `).run(
    estado ?? null,
    fecha_actualizacion ?? null,
    fecha_vencimiento ?? null,
    url_documento ?? null,
    version ?? null,
    responsable ?? null,
    observaciones ?? null,
    id,
  );
  res.json({ ok: true });
}

function obtenerResumenRIOHS(req, res) {
  const { total } = db.prepare('SELECT COUNT(*) AS total FROM riohs_items').get();
  const { vigentes } = db.prepare("SELECT COUNT(*) AS vigentes FROM riohs_items WHERE estado = 'vigente'").get();
  const { pendientes } = db.prepare("SELECT COUNT(*) AS pendientes FROM riohs_items WHERE estado = 'pendiente'").get();
  const { vencidos } = db.prepare("SELECT COUNT(*) AS vencidos FROM riohs_items WHERE estado = 'vencido'").get();
  const porcentaje = total > 0 ? Math.round((vigentes / total) * 100) : 0;
  res.json({ total, vigentes, pendientes, vencidos, porcentaje });
}

// ============================================================
// RIOHS Archivos (ítems)
// ============================================================

function subirArchivoItem(req, res) {
  if (!req.file) return res.status(400).json({ error: 'No se recibió archivo' });

  const { id } = req.params;
  const { version, fecha_vigencia, observaciones } = req.body;
  const url = `/uploads/riohs/items/${req.file.filename}`;

  // Pasar versiones anteriores a historial
  db.prepare("UPDATE riohs_archivos SET es_actual = 0 WHERE item_id = ?").run(id);

  const result = db.prepare(`
    INSERT INTO riohs_archivos
      (item_id, nombre_original, nombre_guardado, url, tamaño_bytes, tipo_mime, version, fecha_vigencia, observaciones, es_actual)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `).run(
    id,
    req.file.originalname,
    req.file.filename,
    url,
    req.file.size,
    req.file.mimetype,
    version || null,
    fecha_vigencia || null,
    observaciones || null,
  );

  // Marcar ítem como vigente automáticamente
  db.prepare(`
    UPDATE riohs_items
    SET estado = 'vigente',
        fecha_actualizacion = date('now'),
        updated_at = datetime('now', 'localtime')
    WHERE id = ? AND estado != 'vigente'
  `).run(id);

  res.status(201).json({
    id: result.lastInsertRowid,
    url,
    nombre_original: req.file.originalname,
    tamaño_bytes: req.file.size,
    tipo_mime: req.file.mimetype,
    version: version || null,
    fecha_vigencia: fecha_vigencia || null,
  });
}

function eliminarArchivoItem(req, res) {
  const { id, archivoId } = req.params;
  const archivo = db.prepare('SELECT * FROM riohs_archivos WHERE id = ? AND item_id = ?').get(archivoId, id);
  if (!archivo) return res.status(404).json({ error: 'Archivo no encontrado' });

  const rutaFisica = path.join(__dirname, '..', 'uploads', 'riohs', 'items', archivo.nombre_guardado);
  if (fs.existsSync(rutaFisica)) fs.unlinkSync(rutaFisica);

  db.prepare('DELETE FROM riohs_archivos WHERE id = ?').run(archivoId);

  // Si era el actual, activar el más reciente del historial (si existe)
  if (archivo.es_actual) {
    const siguiente = db.prepare(
      'SELECT id FROM riohs_archivos WHERE item_id = ? ORDER BY created_at DESC LIMIT 1'
    ).get(id);
    if (siguiente) db.prepare('UPDATE riohs_archivos SET es_actual = 1 WHERE id = ?').run(siguiente.id);
  }

  res.json({ ok: true });
}

function obtenerHistorialItem(req, res) {
  const { id } = req.params;
  const historial = db.prepare(
    'SELECT * FROM riohs_archivos WHERE item_id = ? ORDER BY created_at DESC'
  ).all(id);
  res.json(historial);
}

// ============================================================
// SST Carpetas y Documentos
// ============================================================

function obtenerCarpetas(req, res) {
  const carpetas = db.prepare('SELECT * FROM sst_carpetas ORDER BY numero').all();
  res.json(carpetas);
}

function obtenerDocumentos(req, res) {
  const { carpeta_id } = req.query;
  const base = `
    SELECT sd.*,
           sa.id         AS archivo_id,
           sa.nombre_original,
           sa.url        AS archivo_url,
           sa.tamaño_bytes,
           sa.tipo_mime,
           sa.version    AS archivo_version,
           sa.fecha_vigencia AS fecha_vigencia_archivo,
           sa.created_at AS archivo_created_at
    FROM sst_documentos sd
    LEFT JOIN sst_archivos sa ON sa.documento_id = sd.id AND sa.es_actual = 1
  `;
  const docs = carpeta_id
    ? db.prepare(base + ' WHERE sd.carpeta_id = ? ORDER BY sd.id').all(Number(carpeta_id))
    : db.prepare(base + ' ORDER BY sd.carpeta_id, sd.id').all();
  res.json(docs);
}

function actualizarDocumento(req, res) {
  const { id } = req.params;
  const { disponible, fecha_version, url_referencia, observaciones } = req.body;
  db.prepare(`
    UPDATE sst_documentos
    SET disponible = ?,
        fecha_version = ?,
        url_referencia = ?,
        observaciones = ?,
        updated_at = datetime('now', 'localtime')
    WHERE id = ?
  `).run(
    disponible ? 1 : 0,
    fecha_version ?? null,
    url_referencia ?? null,
    observaciones ?? null,
    id,
  );
  res.json({ ok: true });
}

function obtenerResumenSST(req, res) {
  const carpetas = db.prepare('SELECT * FROM sst_carpetas ORDER BY numero').all();
  const resumen = carpetas.map((c) => {
    const { total } = db.prepare('SELECT COUNT(*) AS total FROM sst_documentos WHERE carpeta_id = ?').get(c.id);
    const { disponibles } = db.prepare(
      'SELECT COUNT(*) AS disponibles FROM sst_documentos WHERE carpeta_id = ? AND disponible = 1'
    ).get(c.id);
    return { ...c, total, disponibles, porcentaje: total > 0 ? Math.round((disponibles / total) * 100) : 0 };
  });
  res.json(resumen);
}

// ============================================================
// SST Archivos (documentos)
// ============================================================

function subirArchivoDocumento(req, res) {
  if (!req.file) return res.status(400).json({ error: 'No se recibió archivo' });

  const { id } = req.params;
  const { version, fecha_vigencia, observaciones } = req.body;
  const url = `/uploads/riohs/sst/${req.file.filename}`;

  db.prepare("UPDATE sst_archivos SET es_actual = 0 WHERE documento_id = ?").run(id);

  const result = db.prepare(`
    INSERT INTO sst_archivos
      (documento_id, nombre_original, nombre_guardado, url, tamaño_bytes, tipo_mime, version, fecha_vigencia, observaciones, es_actual)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `).run(
    id,
    req.file.originalname,
    req.file.filename,
    url,
    req.file.size,
    req.file.mimetype,
    version || null,
    fecha_vigencia || null,
    observaciones || null,
  );

  // Marcar documento como disponible automáticamente
  db.prepare(`
    UPDATE sst_documentos
    SET disponible = 1,
        updated_at = datetime('now', 'localtime')
    WHERE id = ? AND disponible = 0
  `).run(id);

  res.status(201).json({
    id: result.lastInsertRowid,
    url,
    nombre_original: req.file.originalname,
    tamaño_bytes: req.file.size,
    tipo_mime: req.file.mimetype,
    version: version || null,
    fecha_vigencia: fecha_vigencia || null,
  });
}

function eliminarArchivoDocumento(req, res) {
  const { id, archivoId } = req.params;
  const archivo = db.prepare('SELECT * FROM sst_archivos WHERE id = ? AND documento_id = ?').get(archivoId, id);
  if (!archivo) return res.status(404).json({ error: 'Archivo no encontrado' });

  const rutaFisica = path.join(__dirname, '..', 'uploads', 'riohs', 'sst', archivo.nombre_guardado);
  if (fs.existsSync(rutaFisica)) fs.unlinkSync(rutaFisica);

  db.prepare('DELETE FROM sst_archivos WHERE id = ?').run(archivoId);

  if (archivo.es_actual) {
    const siguiente = db.prepare(
      'SELECT id FROM sst_archivos WHERE documento_id = ? ORDER BY created_at DESC LIMIT 1'
    ).get(id);
    if (siguiente) db.prepare('UPDATE sst_archivos SET es_actual = 1 WHERE id = ?').run(siguiente.id);
  }

  res.json({ ok: true });
}

function obtenerHistorialDocumento(req, res) {
  const { id } = req.params;
  const historial = db.prepare(
    'SELECT * FROM sst_archivos WHERE documento_id = ? ORDER BY created_at DESC'
  ).all(id);
  res.json(historial);
}

module.exports = {
  obtenerItems,
  actualizarItem,
  obtenerResumenRIOHS,
  subirArchivoItem,
  eliminarArchivoItem,
  obtenerHistorialItem,
  obtenerCarpetas,
  obtenerDocumentos,
  actualizarDocumento,
  obtenerResumenSST,
  subirArchivoDocumento,
  eliminarArchivoDocumento,
  obtenerHistorialDocumento,
};
