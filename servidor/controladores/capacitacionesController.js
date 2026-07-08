const db = require('../config/db').db;

function obtenerDashboard(req, res) {
  try {
    const año = parseInt(req.query.año) || new Date().getFullYear();
    const total      = db.prepare("SELECT COUNT(*) as n FROM cap_capacitaciones WHERE año=?").get(año).n;
    const realizadas = db.prepare("SELECT COUNT(*) as n FROM cap_capacitaciones WHERE año=? AND estado='realizada'").get(año).n;
    const programadas= db.prepare("SELECT COUNT(*) as n FROM cap_capacitaciones WHERE año=? AND estado='programada'").get(año).n;
    const canceladas = db.prepare("SELECT COUNT(*) as n FROM cap_capacitaciones WHERE año=? AND estado IN ('cancelada','postergada')").get(año).n;
    const horas      = db.prepare("SELECT COALESCE(SUM(duracion_horas),0) as n FROM cap_capacitaciones WHERE año=? AND estado='realizada'").get(año).n;

    const participantes = db.prepare(`
      SELECT COUNT(DISTINCT ca.participante_id) as n
      FROM cap_asistencia ca
      JOIN cap_capacitaciones c ON ca.capacitacion_id=c.id
      WHERE c.año=? AND ca.asistio=1 AND c.estado='realizada'
    `).get(año).n;

    const asistRow = db.prepare(`
      SELECT AVG(CAST(pres AS REAL)/NULLIF(tot,0)*100) as prom
      FROM (
        SELECT c.id, SUM(ca.asistio) as pres, COUNT(ca.id) as tot
        FROM cap_capacitaciones c
        LEFT JOIN cap_asistencia ca ON ca.capacitacion_id=c.id
        WHERE c.año=? AND c.estado='realizada'
        GROUP BY c.id HAVING tot>0
      )
    `).get(año);
    const promedioAsistencia = asistRow?.prom ? Math.round(asistRow.prom) : 0;

    const evalRow = db.prepare(`
      SELECT AVG(aprobado)*100 as prom FROM cap_evaluaciones ce
      JOIN cap_capacitaciones c ON ce.capacitacion_id=c.id WHERE c.año=?
    `).get(año);
    const promedioAprobacion = evalRow?.prom != null ? Math.round(evalRow.prom) : null;

    const porMes = db.prepare(
      "SELECT mes, estado, COUNT(*) as n FROM cap_capacitaciones WHERE año=? GROUP BY mes, estado ORDER BY mes"
    ).all(año);

    const hoy = new Date().toISOString().slice(0,10);
    const proximas = db.prepare(
      "SELECT * FROM cap_capacitaciones WHERE año=? AND estado='programada' AND fecha_programada>=? ORDER BY fecha_programada LIMIT 4"
    ).all(año, hoy);

    const porTipo = db.prepare(
      "SELECT tipo, COUNT(*) as n FROM cap_capacitaciones WHERE año=? GROUP BY tipo"
    ).all(año);

    res.json({
      total, realizadas, programadas, canceladas, horas, participantes,
      promedioAsistencia, promedioAprobacion, porMes, proximas, porTipo,
      cumplimiento: total > 0 ? Math.round((realizadas/total)*100) : 0,
    });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function obtenerCapacitaciones(req, res) {
  try {
    const { año, mes, estado, tipo } = req.query;
    let q = 'SELECT * FROM cap_capacitaciones WHERE 1=1';
    const p = [];
    if (año)    { q += ' AND año=?';    p.push(parseInt(año)); }
    if (mes)    { q += ' AND mes=?';    p.push(parseInt(mes)); }
    if (estado) { q += ' AND estado=?'; p.push(estado); }
    if (tipo)   { q += ' AND tipo=?';   p.push(tipo); }
    q += ' ORDER BY fecha_programada ASC, mes ASC, id ASC';

    const caps = db.prepare(q).all(...p);
    const result = caps.map(c => {
      const a = db.prepare("SELECT COUNT(*) as total, SUM(asistio) as presentes FROM cap_asistencia WHERE capacitacion_id=?").get(c.id);
      return { ...c, total_inscritos: a.total, total_presentes: a.presentes || 0 };
    });
    res.json(result);
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function obtenerCapacitacion(req, res) {
  try {
    const cap = db.prepare('SELECT * FROM cap_capacitaciones WHERE id=?').get(req.params.id);
    if (!cap) return res.status(404).json({ error: 'No encontrada' });
    res.json(cap);
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function crearCapacitacion(req, res) {
  try {
    const { titulo,descripcion,tipo,modalidad,relator,empresa_relator,duracion_horas,
            fecha_programada,hora_inicio,hora_termino,lugar,estado,año,mes,marco_legal,observaciones } = req.body;
    const r = db.prepare(`
      INSERT INTO cap_capacitaciones
        (titulo,descripcion,tipo,modalidad,relator,empresa_relator,duracion_horas,
         fecha_programada,hora_inicio,hora_termino,lugar,estado,año,mes,marco_legal,observaciones)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
    `).run(titulo,descripcion||null,tipo,modalidad||'presencial',relator||null,empresa_relator||null,
           duracion_horas||null,fecha_programada||null,hora_inicio||null,hora_termino||null,
           lugar||null,estado||'programada',año,mes,marco_legal||null,observaciones||null);
    res.json({ id: r.lastInsertRowid, message: 'Capacitación creada' });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function actualizarCapacitacion(req, res) {
  try {
    const { titulo,descripcion,tipo,modalidad,relator,empresa_relator,duracion_horas,
            fecha_programada,hora_inicio,hora_termino,lugar,estado,año,mes,marco_legal,observaciones } = req.body;
    db.prepare(`
      UPDATE cap_capacitaciones SET
        titulo=?,descripcion=?,tipo=?,modalidad=?,relator=?,empresa_relator=?,duracion_horas=?,
        fecha_programada=?,hora_inicio=?,hora_termino=?,lugar=?,estado=?,año=?,mes=?,marco_legal=?,observaciones=?
      WHERE id=?
    `).run(titulo,descripcion||null,tipo,modalidad||'presencial',relator||null,empresa_relator||null,
           duracion_horas||null,fecha_programada||null,hora_inicio||null,hora_termino||null,
           lugar||null,estado||'programada',año,mes,marco_legal||null,observaciones||null,req.params.id);
    res.json({ message: 'Actualizada' });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function eliminarCapacitacion(req, res) {
  try {
    db.prepare('DELETE FROM cap_capacitaciones WHERE id=?').run(req.params.id);
    res.json({ message: 'Eliminada' });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

// ── Asistencia ─────────────────────────────────────────────

function obtenerAsistencia(req, res) {
  try {
    const todos = db.prepare('SELECT * FROM cap_participantes WHERE activo=1 ORDER BY nombre').all();
    const registros = db.prepare('SELECT * FROM cap_asistencia WHERE capacitacion_id=?').all(req.params.id);
    const mapa = {};
    registros.forEach(r => { mapa[r.participante_id] = r; });
    const result = todos.map(p => ({
      ...p,
      activo: Boolean(p.activo),
      asistencia_id: mapa[p.id]?.id || null,
      asistio: Boolean(mapa[p.id]?.asistio),
      observaciones_asistencia: mapa[p.id]?.observaciones || '',
    }));
    res.json(result);
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function guardarAsistencia(req, res) {
  try {
    const { asistencia } = req.body;
    const capId = req.params.id;
    const upsert = db.prepare(`
      INSERT INTO cap_asistencia (capacitacion_id,participante_id,asistio,observaciones)
      VALUES (?,?,?,?)
      ON CONFLICT(capacitacion_id,participante_id) DO UPDATE SET
        asistio=excluded.asistio, observaciones=excluded.observaciones
    `);
    db.transaction(() => {
      for (const a of asistencia) upsert.run(capId, a.participante_id, a.asistio ? 1 : 0, a.observaciones_asistencia || null);
    })();
    res.json({ message: 'Asistencia guardada' });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

// ── Evaluaciones ───────────────────────────────────────────

function obtenerEvaluaciones(req, res) {
  try {
    const asistentes = db.prepare(`
      SELECT ca.participante_id, cp.nombre, cp.rut, cp.cargo, cp.area
      FROM cap_asistencia ca
      JOIN cap_participantes cp ON ca.participante_id=cp.id
      WHERE ca.capacitacion_id=? AND ca.asistio=1 ORDER BY cp.nombre
    `).all(req.params.id);
    const evals = db.prepare('SELECT * FROM cap_evaluaciones WHERE capacitacion_id=?').all(req.params.id);
    const mapa = {};
    evals.forEach(e => { mapa[e.participante_id] = e; });
    const result = asistentes.map(p => ({
      ...p,
      evaluacion_id: mapa[p.participante_id]?.id || null,
      nota: mapa[p.participante_id]?.nota ?? null,
      aprobado: mapa[p.participante_id]?.aprobado ?? null,
      observaciones_eval: mapa[p.participante_id]?.observaciones || '',
    }));
    res.json(result);
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function guardarEvaluaciones(req, res) {
  try {
    const { evaluaciones } = req.body;
    const capId = req.params.id;
    const upsert = db.prepare(`
      INSERT INTO cap_evaluaciones (capacitacion_id,participante_id,nota,aprobado,observaciones)
      VALUES (?,?,?,?,?)
      ON CONFLICT(capacitacion_id,participante_id) DO UPDATE SET
        nota=excluded.nota, aprobado=excluded.aprobado, observaciones=excluded.observaciones
    `);
    db.transaction(() => {
      for (const e of evaluaciones) {
        const nota = (e.nota !== null && e.nota !== '') ? parseInt(e.nota) : null;
        const aprobado = nota !== null ? (nota >= 60 ? 1 : 0) : null;
        upsert.run(capId, e.participante_id, nota, aprobado, e.observaciones_eval || null);
      }
    })();
    res.json({ message: 'Evaluaciones guardadas' });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

// ── Participantes ──────────────────────────────────────────

function obtenerParticipantes(req, res) {
  try {
    const todos = db.prepare('SELECT * FROM cap_participantes ORDER BY nombre').all();
    const result = todos.map(p => {
      const s = db.prepare("SELECT COUNT(*) as total, SUM(asistio) as asistidas FROM cap_asistencia WHERE participante_id=?").get(p.id);
      return { ...p, activo: Boolean(p.activo), total_caps: s.total, asistidas: s.asistidas || 0 };
    });
    res.json(result);
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function crearParticipante(req, res) {
  try {
    const { nombre, rut, cargo, area, email } = req.body;
    const r = db.prepare("INSERT INTO cap_participantes (nombre,rut,cargo,area,email) VALUES (?,?,?,?,?)")
               .run(nombre, rut, cargo||null, area||null, email||null);
    res.json({ id: r.lastInsertRowid, message: 'Participante creado' });
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(400).json({ error: 'El RUT ya existe' });
    res.status(500).json({ error: e.message });
  }
}

function actualizarParticipante(req, res) {
  try {
    const { nombre, rut, cargo, area, email, activo } = req.body;
    db.prepare("UPDATE cap_participantes SET nombre=?,rut=?,cargo=?,area=?,email=?,activo=? WHERE id=?")
      .run(nombre, rut, cargo||null, area||null, email||null, activo ? 1 : 0, req.params.id);
    res.json({ message: 'Actualizado' });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function eliminarParticipante(req, res) {
  try {
    db.prepare("UPDATE cap_participantes SET activo=0 WHERE id=?").run(req.params.id);
    res.json({ message: 'Desactivado' });
  } catch (e) { res.status(500).json({ error: e.message }); }
}

function obtenerPlanAnual(req, res) {
  try {
    const año = parseInt(req.params.anio) || new Date().getFullYear();
    const caps = db.prepare(`
      SELECT c.*, COUNT(ca.id) as total_inscritos, SUM(ca.asistio) as total_presentes
      FROM cap_capacitaciones c
      LEFT JOIN cap_asistencia ca ON ca.capacitacion_id=c.id
      WHERE c.año=? GROUP BY c.id ORDER BY c.mes ASC, c.fecha_programada ASC
    `).all(año);
    res.json(caps);
  } catch (e) { res.status(500).json({ error: e.message }); }
}

module.exports = {
  obtenerDashboard, obtenerCapacitaciones, obtenerCapacitacion,
  crearCapacitacion, actualizarCapacitacion, eliminarCapacitacion,
  obtenerAsistencia, guardarAsistencia,
  obtenerEvaluaciones, guardarEvaluaciones,
  obtenerParticipantes, crearParticipante, actualizarParticipante, eliminarParticipante,
  obtenerPlanAnual,
};
