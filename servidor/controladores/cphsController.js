const { db } = require('../config/db');

// ============================================================
// Integrantes
// ============================================================

function obtenerIntegrantes(req, res) {
  try {
    const rows = db.prepare('SELECT * FROM cphs_integrantes ORDER BY tipo, es_titular DESC, id').all();
    res.json(rows.map((r) => ({ ...r, es_titular: Boolean(r.es_titular), activo: Boolean(r.activo) })));
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function crearIntegrante(req, res) {
  try {
    const { nombre, rut, cargo_empresa, rol_cphs, tipo, es_titular, fecha_inicio, fecha_termino } = req.body;
    const info = db.prepare(`
      INSERT INTO cphs_integrantes (nombre, rut, cargo_empresa, rol_cphs, tipo, es_titular, fecha_inicio, fecha_termino)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(nombre, rut, cargo_empresa, rol_cphs, tipo, es_titular ? 1 : 0, fecha_inicio, fecha_termino);
    const nuevo = db.prepare('SELECT * FROM cphs_integrantes WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ ...nuevo, es_titular: Boolean(nuevo.es_titular), activo: Boolean(nuevo.activo) });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function actualizarIntegrante(req, res) {
  try {
    const { nombre, rut, cargo_empresa, rol_cphs, tipo, es_titular, fecha_inicio, fecha_termino, activo } = req.body;
    db.prepare(`
      UPDATE cphs_integrantes SET nombre=?, rut=?, cargo_empresa=?, rol_cphs=?, tipo=?,
        es_titular=?, fecha_inicio=?, fecha_termino=?, activo=? WHERE id=?
    `).run(nombre, rut, cargo_empresa, rol_cphs, tipo, es_titular ? 1 : 0, fecha_inicio, fecha_termino, activo ? 1 : 0, req.params.id);
    const updated = db.prepare('SELECT * FROM cphs_integrantes WHERE id = ?').get(req.params.id);
    res.json({ ...updated, es_titular: Boolean(updated.es_titular), activo: Boolean(updated.activo) });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function eliminarIntegrante(req, res) {
  try {
    db.prepare('DELETE FROM cphs_integrantes WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

// ============================================================
// Actas
// ============================================================

function obtenerActas(req, res) {
  try {
    const actas = db.prepare(`
      SELECT a.*,
        COUNT(DISTINCT t.id) AS total_temas,
        COUNT(DISTINCT ac.id) AS total_acuerdos,
        SUM(CASE WHEN ac.estado = 'implementado' THEN 1 ELSE 0 END) AS acuerdos_implementados
      FROM cphs_actas a
      LEFT JOIN cphs_temas t ON t.acta_id = a.id
      LEFT JOIN cphs_acuerdos ac ON ac.acta_id = a.id
      GROUP BY a.id
      ORDER BY a.numero_acta DESC
    `).all();
    res.json(actas.map((a) => ({ ...a, quorum_valido: Boolean(a.quorum_valido) })));
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function obtenerActa(req, res) {
  try {
    const acta = db.prepare('SELECT * FROM cphs_actas WHERE id = ?').get(req.params.id);
    if (!acta) return res.status(404).json({ error: 'Acta no encontrada' });

    const asistencia = db.prepare(`
      SELECT ca.*, ci.nombre, ci.cargo_empresa, ci.rol_cphs, ci.tipo, ci.es_titular
      FROM cphs_asistencia ca
      JOIN cphs_integrantes ci ON ci.id = ca.integrante_id
      WHERE ca.acta_id = ?
      ORDER BY ci.tipo, ci.es_titular DESC, ci.id
    `).all(req.params.id);

    const temas = db.prepare('SELECT * FROM cphs_temas WHERE acta_id = ? ORDER BY numero_tema').all(req.params.id);
    const acuerdos = db.prepare('SELECT * FROM cphs_acuerdos WHERE acta_id = ? ORDER BY numero_acuerdo').all(req.params.id);

    res.json({
      ...acta,
      quorum_valido: Boolean(acta.quorum_valido),
      asistencia: asistencia.map((a) => ({ ...a, asistio: Boolean(a.asistio), es_titular: Boolean(a.es_titular) })),
      temas,
      acuerdos,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function crearActa(req, res) {
  try {
    const {
      tipo = 'ordinaria', motivo_extraordinaria, fecha_reunion,
      hora_inicio = '09:00', hora_termino, lugar,
      observaciones, fecha_proxima_reunion,
      presidente_nombre = 'Carlos Mendoza Rivas',
      secretario_nombre = 'María González López',
      estado = 'borrador',
      asistencia = [], temas = [], acuerdos = [],
    } = req.body;

    const { numero_acta: ultimo } = db.prepare('SELECT COALESCE(MAX(numero_acta), 0) AS numero_acta FROM cphs_actas').get();
    const numero_acta = ultimo + 1;

    const quorum = asistencia.filter((a) => a.asistio).length;
    const total_integrantes = db.prepare('SELECT COUNT(*) AS c FROM cphs_integrantes WHERE activo = 1').get().c;
    const quorum_valido = quorum >= Math.ceil(total_integrantes / 2);

    const tx = db.transaction(() => {
      const info = db.prepare(`
        INSERT INTO cphs_actas (numero_acta, tipo, motivo_extraordinaria, fecha_reunion,
          hora_inicio, hora_termino, lugar, quorum, total_integrantes, quorum_valido,
          observaciones, fecha_proxima_reunion, presidente_nombre, secretario_nombre, estado)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(numero_acta, tipo, motivo_extraordinaria || null, fecha_reunion,
        hora_inicio, hora_termino || null, lugar || 'Sala de reuniones, Empresa Retail Calama',
        quorum, total_integrantes, quorum_valido ? 1 : 0,
        observaciones || null, fecha_proxima_reunion || null,
        presidente_nombre, secretario_nombre, estado);
      const actaId = info.lastInsertRowid;

      for (const a of asistencia) {
        db.prepare('INSERT INTO cphs_asistencia (acta_id, integrante_id, asistio) VALUES (?, ?, ?)')
          .run(actaId, a.integrante_id, a.asistio ? 1 : 0);
      }
      temas.forEach((t, i) => {
        db.prepare('INSERT INTO cphs_temas (acta_id, numero_tema, descripcion, responsable, observaciones) VALUES (?, ?, ?, ?, ?)')
          .run(actaId, i + 1, t.descripcion, t.responsable || '', t.observaciones || '');
      });
      acuerdos.forEach((ac, i) => {
        db.prepare(`INSERT INTO cphs_acuerdos (acta_id, numero_acuerdo, descripcion, responsable, plazo, prioridad, estado)
          VALUES (?, ?, ?, ?, ?, ?, 'pendiente')`)
          .run(actaId, i + 1, ac.descripcion, ac.responsable, ac.plazo, ac.prioridad || 'media');
      });
      return actaId;
    });

    const actaId = tx();
    res.status(201).json({ id: actaId, numero_acta });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function actualizarActa(req, res) {
  try {
    const {
      tipo, motivo_extraordinaria, fecha_reunion, hora_inicio, hora_termino, lugar,
      observaciones, fecha_proxima_reunion, presidente_nombre, secretario_nombre, estado,
      asistencia = [], temas = [], acuerdos = [],
    } = req.body;

    const quorum = asistencia.filter((a) => a.asistio).length;
    const total_integrantes = db.prepare('SELECT COUNT(*) AS c FROM cphs_integrantes WHERE activo = 1').get().c;
    const quorum_valido = quorum >= Math.ceil(total_integrantes / 2);

    const tx = db.transaction(() => {
      db.prepare(`
        UPDATE cphs_actas SET tipo=?, motivo_extraordinaria=?, fecha_reunion=?,
          hora_inicio=?, hora_termino=?, lugar=?, quorum=?, total_integrantes=?,
          quorum_valido=?, observaciones=?, fecha_proxima_reunion=?,
          presidente_nombre=?, secretario_nombre=?, estado=? WHERE id=?
      `).run(tipo, motivo_extraordinaria || null, fecha_reunion, hora_inicio,
        hora_termino || null, lugar, quorum, total_integrantes, quorum_valido ? 1 : 0,
        observaciones || null, fecha_proxima_reunion || null,
        presidente_nombre, secretario_nombre, estado, req.params.id);

      db.prepare('DELETE FROM cphs_asistencia WHERE acta_id = ?').run(req.params.id);
      db.prepare('DELETE FROM cphs_temas WHERE acta_id = ?').run(req.params.id);
      db.prepare('DELETE FROM cphs_acuerdos WHERE acta_id = ?').run(req.params.id);

      for (const a of asistencia) {
        db.prepare('INSERT INTO cphs_asistencia (acta_id, integrante_id, asistio) VALUES (?, ?, ?)')
          .run(req.params.id, a.integrante_id, a.asistio ? 1 : 0);
      }
      temas.forEach((t, i) => {
        db.prepare('INSERT INTO cphs_temas (acta_id, numero_tema, descripcion, responsable, observaciones) VALUES (?, ?, ?, ?, ?)')
          .run(req.params.id, i + 1, t.descripcion, t.responsable || '', t.observaciones || '');
      });
      acuerdos.forEach((ac, i) => {
        if (ac.id) {
          db.prepare(`INSERT INTO cphs_acuerdos
            (id, acta_id, numero_acuerdo, descripcion, responsable, plazo, prioridad, estado, porcentaje_avance, descripcion_avance)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
            .run(ac.id, req.params.id, i + 1, ac.descripcion, ac.responsable, ac.plazo,
              ac.prioridad || 'media', ac.estado || 'pendiente', ac.porcentaje_avance || 0, ac.descripcion_avance || null);
        } else {
          db.prepare(`INSERT INTO cphs_acuerdos (acta_id, numero_acuerdo, descripcion, responsable, plazo, prioridad, estado)
            VALUES (?, ?, ?, ?, ?, ?, 'pendiente')`)
            .run(req.params.id, i + 1, ac.descripcion, ac.responsable, ac.plazo, ac.prioridad || 'media');
        }
      });
    });

    tx();
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function eliminarActa(req, res) {
  try {
    db.prepare('DELETE FROM cphs_actas WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

// ============================================================
// Acuerdos
// ============================================================

function obtenerAcuerdos(req, res) {
  try {
    const rows = db.prepare(`
      SELECT ac.*, a.numero_acta, a.fecha_reunion, a.tipo AS tipo_acta
      FROM cphs_acuerdos ac
      JOIN cphs_actas a ON a.id = ac.acta_id
      ORDER BY a.numero_acta DESC, ac.numero_acuerdo
    `).all();
    res.json(rows);
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function actualizarAcuerdo(req, res) {
  try {
    const { estado, porcentaje_avance, descripcion_avance, fecha_implementacion } = req.body;
    db.prepare(`
      UPDATE cphs_acuerdos SET estado=?, porcentaje_avance=?, descripcion_avance=?, fecha_implementacion=? WHERE id=?
    `).run(estado, porcentaje_avance || 0, descripcion_avance || null, fecha_implementacion || null, req.params.id);
    const updated = db.prepare('SELECT * FROM cphs_acuerdos WHERE id = ?').get(req.params.id);
    res.json(updated);
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function obtenerResumenAcuerdos(req, res) {
  try {
    const resumen = db.prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN estado = 'implementado' THEN 1 ELSE 0 END) AS implementados,
        SUM(CASE WHEN estado = 'en_proceso'   THEN 1 ELSE 0 END) AS en_proceso,
        SUM(CASE WHEN estado = 'pendiente'    THEN 1 ELSE 0 END) AS pendientes,
        SUM(CASE WHEN estado = 'vencido'      THEN 1 ELSE 0 END) AS vencidos
      FROM cphs_acuerdos
    `).get();
    res.json(resumen);
  } catch (e) { res.status(500).json({ error: e.message }); }
}

// ============================================================
// Dashboard
// ============================================================

function obtenerDashboardResumen(req, res) {
  try {
    const año = req.query.año || new Date().getFullYear();

    const actas = db.prepare(`
      SELECT numero_acta, fecha_reunion, estado, quorum, quorum_valido
      FROM cphs_actas
      WHERE strftime('%Y', fecha_reunion) = ?
      ORDER BY numero_acta
    `).all(String(año));

    const resumenAcuerdos = db.prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN estado = 'implementado' THEN 1 ELSE 0 END) AS implementados,
        SUM(CASE WHEN estado = 'en_proceso'   THEN 1 ELSE 0 END) AS en_proceso,
        SUM(CASE WHEN estado = 'pendiente'    THEN 1 ELSE 0 END) AS pendientes,
        SUM(CASE WHEN estado = 'vencido'      THEN 1 ELSE 0 END) AS vencidos
      FROM cphs_acuerdos
    `).get();

    const integrantes = db.prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN tipo = 'empresa'    THEN 1 ELSE 0 END) AS empresa,
        SUM(CASE WHEN tipo = 'trabajador' THEN 1 ELSE 0 END) AS trabajadores
      FROM cphs_integrantes WHERE activo = 1
    `).get();

    const proximaReunion = db.prepare(`
      SELECT fecha_proxima_reunion FROM cphs_actas
      WHERE fecha_proxima_reunion > date('now')
      ORDER BY fecha_proxima_reunion ASC LIMIT 1
    `).get();

    const ultimasActas = db.prepare(`
      SELECT a.id, a.numero_acta, a.fecha_reunion, a.estado, a.quorum, a.quorum_valido,
        COUNT(DISTINCT t.id) AS total_temas,
        COUNT(DISTINCT ac.id) AS total_acuerdos,
        SUM(CASE WHEN ac.estado = 'implementado' THEN 1 ELSE 0 END) AS acuerdos_implementados
      FROM cphs_actas a
      LEFT JOIN cphs_temas t ON t.acta_id = a.id
      LEFT JOIN cphs_acuerdos ac ON ac.acta_id = a.id
      GROUP BY a.id
      ORDER BY a.numero_acta DESC LIMIT 3
    `).all();

    // Acuerdos pendientes de las últimas 3 actas
    const acuerdosPendientes = db.prepare(`
      SELECT COUNT(*) AS total FROM cphs_acuerdos
      WHERE estado IN ('pendiente','en_proceso')
        AND acta_id IN (SELECT id FROM cphs_actas ORDER BY numero_acta DESC LIMIT 3)
    `).get();

    res.json({
      reuniones: {
        realizadas: actas.length,
        obligatorias: 12,
        porcentaje: Math.round((actas.length / 12) * 100),
        porMes: actas.reduce((acc, a) => {
          const mes = parseInt(a.fecha_reunion.split('-')[1]);
          acc[mes] = { estado: 'realizada', quorum_valido: Boolean(a.quorum_valido) };
          return acc;
        }, {}),
        proximaReunion: proximaReunion?.fecha_proxima_reunion || null,
      },
      acuerdos: { ...resumenAcuerdos, pendientesUltimas3: acuerdosPendientes.total },
      integrantes,
      ultimasActas: ultimasActas.map((a) => ({ ...a, quorum_valido: Boolean(a.quorum_valido) })),
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

// ============================================================
// Programa anual
// ============================================================

function obtenerPrograma(req, res) {
  try {
    const año = req.params.anio || new Date().getFullYear();
    const rows = db.prepare('SELECT * FROM cphs_programa WHERE año = ? ORDER BY mes, id').all(parseInt(año));
    res.json(rows.map((r) => ({ ...r, realizado: Boolean(r.realizado) })));
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function crearActividad(req, res) {
  try {
    const { mes, año, tipo_actividad, descripcion, responsable = 'CPHS' } = req.body;
    const info = db.prepare(
      'INSERT INTO cphs_programa (mes, año, tipo_actividad, descripcion, responsable) VALUES (?, ?, ?, ?, ?)'
    ).run(mes, año, tipo_actividad, descripcion, responsable);
    const nueva = db.prepare('SELECT * FROM cphs_programa WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json({ ...nueva, realizado: Boolean(nueva.realizado) });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function actualizarActividad(req, res) {
  try {
    const { mes, año, tipo_actividad, descripcion, responsable, realizado } = req.body;
    db.prepare('UPDATE cphs_programa SET mes=?, año=?, tipo_actividad=?, descripcion=?, responsable=?, realizado=? WHERE id=?')
      .run(mes, año, tipo_actividad, descripcion, responsable, realizado ? 1 : 0, req.params.id);
    const updated = db.prepare('SELECT * FROM cphs_programa WHERE id = ?').get(req.params.id);
    res.json({ ...updated, realizado: Boolean(updated.realizado) });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

module.exports = {
  obtenerIntegrantes, crearIntegrante, actualizarIntegrante, eliminarIntegrante,
  obtenerActas, obtenerActa, crearActa, actualizarActa, eliminarActa,
  obtenerAcuerdos, actualizarAcuerdo, obtenerResumenAcuerdos,
  obtenerDashboardResumen,
  obtenerPrograma, crearActividad, actualizarActividad,
};
