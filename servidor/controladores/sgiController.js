const { db } = require('../config/db');

// ── CONTEXTO ORGANIZACIONAL ──────────────────────────────────

function obtenerContexto(req, res) {
  const fila = db.prepare('SELECT * FROM sgi_contexto ORDER BY id DESC LIMIT 1').get();
  res.json(fila || null);
}

function guardarContexto(req, res) {
  const { mision, vision, alcance, politica_calidad, politica_ambiental, politica_sst, actualizado_por } = req.body;
  const existente = db.prepare('SELECT id FROM sgi_contexto LIMIT 1').get();

  if (existente) {
    db.prepare(`
      UPDATE sgi_contexto SET
        mision = ?, vision = ?, alcance = ?,
        politica_calidad = ?, politica_ambiental = ?, politica_sst = ?,
        fecha_actualizacion = date('now'), actualizado_por = ?
      WHERE id = ?
    `).run(mision, vision, alcance, politica_calidad, politica_ambiental, politica_sst, actualizado_por, existente.id);
    res.json({ ok: true, id: existente.id });
  } else {
    const info = db.prepare(`
      INSERT INTO sgi_contexto (mision, vision, alcance, politica_calidad, politica_ambiental, politica_sst, actualizado_por)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(mision, vision, alcance, politica_calidad, politica_ambiental, politica_sst, actualizado_por);
    res.json({ ok: true, id: info.lastInsertRowid });
  }
}

// ── PARTES INTERESADAS ───────────────────────────────────────

function obtenerPartesInteresadas(req, res) {
  const filas = db.prepare('SELECT * FROM sgi_partes_interesadas WHERE activo = 1 ORDER BY tipo, nombre').all();
  res.json(filas);
}

function crearParteInteresada(req, res) {
  const { nombre, tipo, descripcion, necesidades, expectativas, nivel_interes, nivel_influencia, normas_aplicables, requisitos } = req.body;
  const info = db.prepare(`
    INSERT INTO sgi_partes_interesadas (nombre, tipo, descripcion, necesidades, expectativas, nivel_interes, nivel_influencia, normas_aplicables, requisitos)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(nombre, tipo, descripcion, necesidades, expectativas, nivel_interes || 'Medio', nivel_influencia || 'Medio', normas_aplicables || '9001,14001,45001', requisitos);
  res.json({ ok: true, id: info.lastInsertRowid });
}

function actualizarParteInteresada(req, res) {
  const { id } = req.params;
  const { nombre, tipo, descripcion, necesidades, expectativas, nivel_interes, nivel_influencia, normas_aplicables, requisitos } = req.body;
  db.prepare(`
    UPDATE sgi_partes_interesadas SET
      nombre = ?, tipo = ?, descripcion = ?, necesidades = ?, expectativas = ?,
      nivel_interes = ?, nivel_influencia = ?, normas_aplicables = ?, requisitos = ?
    WHERE id = ?
  `).run(nombre, tipo, descripcion, necesidades, expectativas, nivel_interes, nivel_influencia, normas_aplicables, requisitos, id);
  res.json({ ok: true });
}

function eliminarParteInteresada(req, res) {
  const { id } = req.params;
  db.prepare('UPDATE sgi_partes_interesadas SET activo = 0 WHERE id = ?').run(id);
  res.json({ ok: true });
}

// ── FODA ─────────────────────────────────────────────────────

function obtenerFoda(req, res) {
  const filas = db.prepare("SELECT * FROM sgi_foda WHERE activo = 1 ORDER BY tipo, prioridad DESC").all();
  res.json(filas);
}

function crearFodaItem(req, res) {
  const { tipo, descripcion, norma_relacionada, prioridad } = req.body;
  const info = db.prepare(`
    INSERT INTO sgi_foda (tipo, descripcion, norma_relacionada, prioridad)
    VALUES (?, ?, ?, ?)
  `).run(tipo, descripcion, norma_relacionada || 'Todas', prioridad || 'Media');
  res.json({ ok: true, id: info.lastInsertRowid });
}

function actualizarFodaItem(req, res) {
  const { id } = req.params;
  const { tipo, descripcion, norma_relacionada, prioridad } = req.body;
  db.prepare(`
    UPDATE sgi_foda SET tipo = ?, descripcion = ?, norma_relacionada = ?, prioridad = ?
    WHERE id = ?
  `).run(tipo, descripcion, norma_relacionada, prioridad, id);
  res.json({ ok: true });
}

function eliminarFodaItem(req, res) {
  const { id } = req.params;
  db.prepare('UPDATE sgi_foda SET activo = 0 WHERE id = ?').run(id);
  res.json({ ok: true });
}

// ── REQUISITOS LEGALES ───────────────────────────────────────

function obtenerRequisitosLegales(req, res) {
  const filas = db.prepare('SELECT * FROM sgi_requisitos_legales WHERE activo = 1 ORDER BY norma_sgi, tipo, codigo').all();
  res.json(filas);
}

function crearRequisitoLegal(req, res) {
  const {
    codigo, nombre, tipo, organismo, descripcion, requisito_aplicable,
    norma_sgi, area, estado, responsable, evidencia,
    frecuencia_revision, fecha_verificacion, proxima_verificacion, observaciones,
  } = req.body;
  const info = db.prepare(`
    INSERT INTO sgi_requisitos_legales
      (codigo, nombre, tipo, organismo, descripcion, requisito_aplicable,
       norma_sgi, area, estado, responsable, evidencia,
       frecuencia_revision, fecha_verificacion, proxima_verificacion, observaciones)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `).run(codigo, nombre, tipo, organismo, descripcion, requisito_aplicable,
         norma_sgi, area, estado, responsable, evidencia,
         frecuencia_revision, fecha_verificacion, proxima_verificacion, observaciones);
  res.json({ ok: true, id: info.lastInsertRowid });
}

function actualizarRequisitoLegal(req, res) {
  const { id } = req.params;
  const {
    codigo, nombre, tipo, organismo, descripcion, requisito_aplicable,
    norma_sgi, area, estado, responsable, evidencia,
    frecuencia_revision, fecha_verificacion, proxima_verificacion, observaciones,
  } = req.body;
  db.prepare(`
    UPDATE sgi_requisitos_legales SET
      codigo=?, nombre=?, tipo=?, organismo=?, descripcion=?, requisito_aplicable=?,
      norma_sgi=?, area=?, estado=?, responsable=?, evidencia=?,
      frecuencia_revision=?, fecha_verificacion=?, proxima_verificacion=?, observaciones=?
    WHERE id=?
  `).run(codigo, nombre, tipo, organismo, descripcion, requisito_aplicable,
         norma_sgi, area, estado, responsable, evidencia,
         frecuencia_revision, fecha_verificacion, proxima_verificacion, observaciones, id);
  res.json({ ok: true });
}

function eliminarRequisitoLegal(req, res) {
  const { id } = req.params;
  db.prepare('UPDATE sgi_requisitos_legales SET activo = 0 WHERE id = ?').run(id);
  res.json({ ok: true });
}

// ── ASPECTOS E IMPACTOS AMBIENTALES ─────────────────────────

function obtenerAspectos(req, res) {
  const filas = db.prepare('SELECT * FROM sgi_aspectos_impactos WHERE activo = 1 ORDER BY significativo DESC, significancia DESC').all();
  res.json(filas);
}

function crearAspecto(req, res) {
  const { proceso, aspecto, impacto, tipo_aspecto, condicion, factor_ambiental, magnitud, frecuencia, control_operacional, objetivo_asociado, responsable } = req.body;
  const info = db.prepare(`
    INSERT INTO sgi_aspectos_impactos
      (proceso, aspecto, impacto, tipo_aspecto, condicion, factor_ambiental, magnitud, frecuencia, control_operacional, objetivo_asociado, responsable)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)
  `).run(proceso, aspecto, impacto, tipo_aspecto, condicion, factor_ambiental, magnitud, frecuencia, control_operacional, objetivo_asociado, responsable);
  res.json({ ok: true, id: info.lastInsertRowid });
}

function actualizarAspecto(req, res) {
  const { id } = req.params;
  const { proceso, aspecto, impacto, tipo_aspecto, condicion, factor_ambiental, magnitud, frecuencia, control_operacional, objetivo_asociado, responsable } = req.body;
  db.prepare(`
    UPDATE sgi_aspectos_impactos SET
      proceso=?, aspecto=?, impacto=?, tipo_aspecto=?, condicion=?,
      factor_ambiental=?, magnitud=?, frecuencia=?,
      control_operacional=?, objetivo_asociado=?, responsable=?
    WHERE id=?
  `).run(proceso, aspecto, impacto, tipo_aspecto, condicion, factor_ambiental, magnitud, frecuencia, control_operacional, objetivo_asociado, responsable, id);
  res.json({ ok: true });
}

function eliminarAspecto(req, res) {
  const { id } = req.params;
  db.prepare('UPDATE sgi_aspectos_impactos SET activo = 0 WHERE id = ?').run(id);
  res.json({ ok: true });
}

// ── GESTIÓN DE RESIDUOS ──────────────────────────────────────

function obtenerResiduos(req, res) {
  const filas = db.prepare('SELECT * FROM sgi_residuos ORDER BY mes DESC, tipo_residuo').all();
  res.json(filas);
}

function crearResiduo(req, res) {
  const { mes, tipo_residuo, descripcion, cantidad_kg, gestor_autorizado, disposicion_final, numero_manifiesto, observaciones } = req.body;
  const info = db.prepare(`
    INSERT INTO sgi_residuos (mes, tipo_residuo, descripcion, cantidad_kg, gestor_autorizado, disposicion_final, numero_manifiesto, observaciones)
    VALUES (?,?,?,?,?,?,?,?)
  `).run(mes, tipo_residuo, descripcion, cantidad_kg, gestor_autorizado, disposicion_final, numero_manifiesto, observaciones);
  res.json({ ok: true, id: info.lastInsertRowid });
}

function actualizarResiduo(req, res) {
  const { id } = req.params;
  const { mes, tipo_residuo, descripcion, cantidad_kg, gestor_autorizado, disposicion_final, numero_manifiesto, observaciones } = req.body;
  db.prepare(`
    UPDATE sgi_residuos SET mes=?, tipo_residuo=?, descripcion=?, cantidad_kg=?,
      gestor_autorizado=?, disposicion_final=?, numero_manifiesto=?, observaciones=?
    WHERE id=?
  `).run(mes, tipo_residuo, descripcion, cantidad_kg, gestor_autorizado, disposicion_final, numero_manifiesto, observaciones, id);
  res.json({ ok: true });
}

function eliminarResiduo(req, res) {
  const { id } = req.params;
  db.prepare('DELETE FROM sgi_residuos WHERE id = ?').run(id);
  res.json({ ok: true });
}

// ── CONSUMO DE RECURSOS ──────────────────────────────────────

function obtenerConsumos(req, res) {
  const filas = db.prepare('SELECT * FROM sgi_consumos ORDER BY mes DESC, tipo').all();
  res.json(filas);
}

function upsertConsumo(req, res) {
  const { mes, tipo, valor, unidad, meta, costo, observaciones } = req.body;
  const existente = db.prepare('SELECT id FROM sgi_consumos WHERE mes = ? AND tipo = ?').get(mes, tipo);
  if (existente) {
    db.prepare('UPDATE sgi_consumos SET valor=?, unidad=?, meta=?, costo=?, observaciones=? WHERE id=?')
      .run(valor, unidad, meta, costo, observaciones, existente.id);
    res.json({ ok: true, id: existente.id });
  } else {
    const info = db.prepare('INSERT INTO sgi_consumos (mes, tipo, valor, unidad, meta, costo, observaciones) VALUES (?,?,?,?,?,?,?)')
      .run(mes, tipo, valor, unidad, meta, costo, observaciones);
    res.json({ ok: true, id: info.lastInsertRowid });
  }
}

function eliminarConsumo(req, res) {
  const { id } = req.params;
  db.prepare('DELETE FROM sgi_consumos WHERE id = ?').run(id);
  res.json({ ok: true });
}

// ── PROCESOS ─────────────────────────────────────────────────

function obtenerProcesos(req, res) {
  res.json(db.prepare('SELECT * FROM sgi_procesos WHERE activo=1 ORDER BY tipo, nombre').all());
}
function crearProceso(req, res) {
  const { nombre, tipo, descripcion, objetivo, entradas, salidas, indicador, responsable } = req.body;
  const info = db.prepare('INSERT INTO sgi_procesos (nombre,tipo,descripcion,objetivo,entradas,salidas,indicador,responsable) VALUES (?,?,?,?,?,?,?,?)')
    .run(nombre, tipo, descripcion, objetivo, entradas, salidas, indicador, responsable);
  res.json({ ok: true, id: info.lastInsertRowid });
}
function actualizarProceso(req, res) {
  const { id } = req.params;
  const { nombre, tipo, descripcion, objetivo, entradas, salidas, indicador, responsable } = req.body;
  db.prepare('UPDATE sgi_procesos SET nombre=?,tipo=?,descripcion=?,objetivo=?,entradas=?,salidas=?,indicador=?,responsable=? WHERE id=?')
    .run(nombre, tipo, descripcion, objetivo, entradas, salidas, indicador, responsable, id);
  res.json({ ok: true });
}
function eliminarProceso(req, res) {
  db.prepare('UPDATE sgi_procesos SET activo=0 WHERE id=?').run(req.params.id);
  res.json({ ok: true });
}

// ── KPI ──────────────────────────────────────────────────────

function obtenerKpis(req, res) {
  const kpis = db.prepare('SELECT * FROM sgi_kpi WHERE activo=1 ORDER BY norma_sgi, nombre').all();
  const registros = db.prepare('SELECT * FROM sgi_kpi_registros ORDER BY kpi_id, periodo').all();
  res.json({ kpis, registros });
}
function crearKpi(req, res) {
  const { nombre, descripcion, formula, unidad, meta, tipo_meta, frecuencia, proceso, norma_sgi, responsable } = req.body;
  const info = db.prepare('INSERT INTO sgi_kpi (nombre,descripcion,formula,unidad,meta,tipo_meta,frecuencia,proceso,norma_sgi,responsable) VALUES (?,?,?,?,?,?,?,?,?,?)')
    .run(nombre, descripcion, formula, unidad, meta, tipo_meta, frecuencia, proceso, norma_sgi, responsable);
  res.json({ ok: true, id: info.lastInsertRowid });
}
function actualizarKpi(req, res) {
  const { id } = req.params;
  const { nombre, descripcion, formula, unidad, meta, tipo_meta, frecuencia, proceso, norma_sgi, responsable } = req.body;
  db.prepare('UPDATE sgi_kpi SET nombre=?,descripcion=?,formula=?,unidad=?,meta=?,tipo_meta=?,frecuencia=?,proceso=?,norma_sgi=?,responsable=? WHERE id=?')
    .run(nombre, descripcion, formula, unidad, meta, tipo_meta, frecuencia, proceso, norma_sgi, responsable, id);
  res.json({ ok: true });
}
function eliminarKpi(req, res) {
  db.prepare('UPDATE sgi_kpi SET activo=0 WHERE id=?').run(req.params.id);
  res.json({ ok: true });
}
function registrarMedicion(req, res) {
  const { kpi_id, periodo, valor, observaciones } = req.body;
  const ex = db.prepare('SELECT id FROM sgi_kpi_registros WHERE kpi_id=? AND periodo=?').get(kpi_id, periodo);
  if (ex) {
    db.prepare('UPDATE sgi_kpi_registros SET valor=?,observaciones=? WHERE id=?').run(valor, observaciones, ex.id);
    res.json({ ok: true, id: ex.id });
  } else {
    const info = db.prepare('INSERT INTO sgi_kpi_registros (kpi_id,periodo,valor,observaciones) VALUES (?,?,?,?)').run(kpi_id, periodo, valor, observaciones);
    res.json({ ok: true, id: info.lastInsertRowid });
  }
}
function eliminarMedicion(req, res) {
  db.prepare('DELETE FROM sgi_kpi_registros WHERE id=?').run(req.params.id);
  res.json({ ok: true });
}

// ── NO CONFORMIDADES ─────────────────────────────────────────

function obtenerNC(req, res) {
  res.json(db.prepare('SELECT * FROM sgi_no_conformidades WHERE activo=1 ORDER BY fecha_deteccion DESC').all());
}
function crearNC(req, res) {
  const campos = ['codigo','fecha_deteccion','origen','norma_sgi','descripcion','accion_inmediata','causa_raiz','accion_correctiva','responsable','fecha_compromiso','fecha_cierre','estado','eficacia','observaciones'];
  const vals = campos.map(c => req.body[c] ?? null);
  const info = db.prepare(`INSERT INTO sgi_no_conformidades (${campos.join(',')}) VALUES (${campos.map(() => '?').join(',')})`).run(...vals);
  res.json({ ok: true, id: info.lastInsertRowid });
}
function actualizarNC(req, res) {
  const { id } = req.params;
  const campos = ['codigo','fecha_deteccion','origen','norma_sgi','descripcion','accion_inmediata','causa_raiz','accion_correctiva','responsable','fecha_compromiso','fecha_cierre','estado','eficacia','observaciones'];
  const vals = [...campos.map(c => req.body[c] ?? null), id];
  db.prepare(`UPDATE sgi_no_conformidades SET ${campos.map(c => `${c}=?`).join(',')} WHERE id=?`).run(...vals);
  res.json({ ok: true });
}
function eliminarNC(req, res) {
  db.prepare('UPDATE sgi_no_conformidades SET activo=0 WHERE id=?').run(req.params.id);
  res.json({ ok: true });
}

// ── SATISFACCIÓN DEL CLIENTE ─────────────────────────────────

function obtenerSatisfaccion(req, res) {
  res.json(db.prepare('SELECT * FROM sgi_satisfaccion ORDER BY fecha DESC').all());
}
function crearSatisfaccion(req, res) {
  const { fecha, tipo, origen, area, descripcion, accion_tomada, estado, fecha_respuesta, satisfecho } = req.body;
  const info = db.prepare('INSERT INTO sgi_satisfaccion (fecha,tipo,origen,area,descripcion,accion_tomada,estado,fecha_respuesta,satisfecho) VALUES (?,?,?,?,?,?,?,?,?)')
    .run(fecha, tipo, origen, area, descripcion, accion_tomada, estado, fecha_respuesta, satisfecho ?? null);
  res.json({ ok: true, id: info.lastInsertRowid });
}
function actualizarSatisfaccion(req, res) {
  const { id } = req.params;
  const { fecha, tipo, origen, area, descripcion, accion_tomada, estado, fecha_respuesta, satisfecho } = req.body;
  db.prepare('UPDATE sgi_satisfaccion SET fecha=?,tipo=?,origen=?,area=?,descripcion=?,accion_tomada=?,estado=?,fecha_respuesta=?,satisfecho=? WHERE id=?')
    .run(fecha, tipo, origen, area, descripcion, accion_tomada, estado, fecha_respuesta, satisfecho ?? null, id);
  res.json({ ok: true });
}
function eliminarSatisfaccion(req, res) {
  db.prepare('DELETE FROM sgi_satisfaccion WHERE id=?').run(req.params.id);
  res.json({ ok: true });
}

// ── RESUMEN DASHBOARD ────────────────────────────────────────

function obtenerResumen(req, res) {
  const contexto = db.prepare('SELECT id FROM sgi_contexto LIMIT 1').get();
  const totalPI = db.prepare('SELECT COUNT(*) AS total FROM sgi_partes_interesadas WHERE activo = 1').get().total;
  const piInterno = db.prepare("SELECT COUNT(*) AS total FROM sgi_partes_interesadas WHERE activo = 1 AND tipo = 'Interno'").get().total;
  const piExterno = db.prepare("SELECT COUNT(*) AS total FROM sgi_partes_interesadas WHERE activo = 1 AND tipo = 'Externo'").get().total;
  const totalFoda = db.prepare('SELECT COUNT(*) AS total FROM sgi_foda WHERE activo = 1').get().total;

  const fodaPorTipo = db.prepare(
    'SELECT tipo, COUNT(*) AS total FROM sgi_foda WHERE activo = 1 GROUP BY tipo'
  ).all();

  const totalRL = db.prepare('SELECT COUNT(*) AS total FROM sgi_requisitos_legales WHERE activo = 1').get().total;
  const rlPorEstado = db.prepare(
    'SELECT estado, COUNT(*) AS total FROM sgi_requisitos_legales WHERE activo = 1 GROUP BY estado'
  ).all();
  const rlPorNorma = db.prepare(
    'SELECT norma_sgi, COUNT(*) AS total FROM sgi_requisitos_legales WHERE activo = 1 GROUP BY norma_sgi'
  ).all();

  const totalAspectos = db.prepare('SELECT COUNT(*) AS total FROM sgi_aspectos_impactos WHERE activo = 1').get().total;
  const aspectosSig = db.prepare('SELECT COUNT(*) AS total FROM sgi_aspectos_impactos WHERE activo = 1 AND significativo = 1').get().total;

  const consumoUltimoMes = db.prepare(`
    SELECT tipo, valor, unidad FROM sgi_consumos
    WHERE mes = (SELECT MAX(mes) FROM sgi_consumos) ORDER BY tipo
  `).all();

  const ncPorEstado = db.prepare('SELECT estado, COUNT(*) AS total FROM sgi_no_conformidades WHERE activo=1 GROUP BY estado').all();
  const totalNC = db.prepare('SELECT COUNT(*) AS total FROM sgi_no_conformidades WHERE activo=1').get().total;
  const totalKpi = db.prepare('SELECT COUNT(*) AS total FROM sgi_kpi WHERE activo=1').get().total;

  const totalAuditorias = db.prepare('SELECT COUNT(*) AS total FROM sgi_auditorias WHERE activo=1').get().total;
  const audPorEstado = db.prepare("SELECT estado, COUNT(*) AS total FROM sgi_auditorias WHERE activo=1 GROUP BY estado").all();
  const totalRevisiones = db.prepare('SELECT COUNT(*) AS total FROM sgi_revision_direccion WHERE activo=1').get().total;
  const ultimaRevision = db.prepare("SELECT fecha FROM sgi_revision_direccion WHERE activo=1 ORDER BY fecha DESC LIMIT 1").get();

  const totalObjetivosSst = db.prepare('SELECT COUNT(*) AS total FROM sgi_objetivos_sst WHERE activo=1').get().total;
  const objSstPorEstado = db.prepare('SELECT estado, COUNT(*) AS total FROM sgi_objetivos_sst WHERE activo=1 GROUP BY estado').all();
  const totalContratistas = db.prepare('SELECT COUNT(*) AS total FROM sgi_contratistas WHERE activo=1').get().total;
  const contratistasAprobados = db.prepare("SELECT COUNT(*) AS total FROM sgi_contratistas WHERE activo=1 AND evaluacion='Aprobado'").get().total;
  const totalProcesos = db.prepare('SELECT COUNT(*) AS total FROM sgi_procesos WHERE activo=1').get().total;

  res.json({
    tieneContexto: !!contexto,
    totalPartes: totalPI, piInterno, piExterno,
    totalFoda, fodaPorTipo,
    totalRL, rlPorEstado, rlPorNorma,
    totalAspectos, aspectosSig, consumoUltimoMes,
    ncPorEstado, totalNC, totalKpi,
    totalObjetivosSst, objSstPorEstado,
    totalContratistas, contratistasAprobados,
    totalProcesos,
    totalAuditorias, audPorEstado,
    totalRevisiones, ultimaRevision: ultimaRevision?.fecha || null,
  });
}

// ── AUDITORÍAS ───────────────────────────────────────────────

function obtenerAuditorias(req, res) {
  const rows = db.prepare('SELECT * FROM sgi_auditorias WHERE activo=1 ORDER BY fecha_planificada DESC').all();
  res.json(rows);
}

function crearAuditoria(req, res) {
  const { codigo, tipo, norma_sgi, alcance, criterios, auditor, area_auditada, fecha_planificada, fecha_realizada, estado, n_nc, n_observaciones, n_oportunidades, conclusion } = req.body;
  const r = db.prepare(`INSERT INTO sgi_auditorias
    (codigo, tipo, norma_sgi, alcance, criterios, auditor, area_auditada, fecha_planificada, fecha_realizada, estado, n_nc, n_observaciones, n_oportunidades, conclusion)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(codigo, tipo || 'Interna', norma_sgi || 'Todas', alcance || null, criterios || null, auditor || null, area_auditada || null, fecha_planificada || null, fecha_realizada || null, estado || 'Planificada', n_nc || 0, n_observaciones || 0, n_oportunidades || 0, conclusion || null);
  res.status(201).json({ id: r.lastInsertRowid });
}

function actualizarAuditoria(req, res) {
  const { codigo, tipo, norma_sgi, alcance, criterios, auditor, area_auditada, fecha_planificada, fecha_realizada, estado, n_nc, n_observaciones, n_oportunidades, conclusion } = req.body;
  db.prepare(`UPDATE sgi_auditorias SET
    codigo=?, tipo=?, norma_sgi=?, alcance=?, criterios=?, auditor=?, area_auditada=?,
    fecha_planificada=?, fecha_realizada=?, estado=?, n_nc=?, n_observaciones=?, n_oportunidades=?, conclusion=?
    WHERE id=? AND activo=1`)
    .run(codigo, tipo, norma_sgi, alcance || null, criterios || null, auditor || null, area_auditada || null, fecha_planificada || null, fecha_realizada || null, estado, n_nc || 0, n_observaciones || 0, n_oportunidades || 0, conclusion || null, req.params.id);
  res.json({ ok: true });
}

function eliminarAuditoria(req, res) {
  db.prepare('UPDATE sgi_auditorias SET activo=0 WHERE id=?').run(req.params.id);
  res.json({ ok: true });
}

// ── REVISIÓN POR LA DIRECCIÓN ────────────────────────────────

function obtenerRevisiones(req, res) {
  const rows = db.prepare('SELECT * FROM sgi_revision_direccion WHERE activo=1 ORDER BY fecha DESC').all();
  res.json(rows);
}

function crearRevision(req, res) {
  const f = req.body;
  const r = db.prepare(`INSERT INTO sgi_revision_direccion
    (codigo, fecha, participantes, entrada_desempeno_kpi, entrada_nc_capa, entrada_auditorias,
     entrada_partes_interesadas, entrada_riesgos, entrada_objetivos, entrada_recursos,
     salida_oportunidades, salida_cambios, salida_recursos, conclusion, proxima_revision)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(f.codigo, f.fecha, f.participantes || null,
      f.entrada_desempeno_kpi || null, f.entrada_nc_capa || null, f.entrada_auditorias || null,
      f.entrada_partes_interesadas || null, f.entrada_riesgos || null, f.entrada_objetivos || null, f.entrada_recursos || null,
      f.salida_oportunidades || null, f.salida_cambios || null, f.salida_recursos || null,
      f.conclusion || null, f.proxima_revision || null);
  res.status(201).json({ id: r.lastInsertRowid });
}

function actualizarRevision(req, res) {
  const f = req.body;
  db.prepare(`UPDATE sgi_revision_direccion SET
    codigo=?, fecha=?, participantes=?, entrada_desempeno_kpi=?, entrada_nc_capa=?, entrada_auditorias=?,
    entrada_partes_interesadas=?, entrada_riesgos=?, entrada_objetivos=?, entrada_recursos=?,
    salida_oportunidades=?, salida_cambios=?, salida_recursos=?, conclusion=?, proxima_revision=?
    WHERE id=? AND activo=1`)
    .run(f.codigo, f.fecha, f.participantes || null,
      f.entrada_desempeno_kpi || null, f.entrada_nc_capa || null, f.entrada_auditorias || null,
      f.entrada_partes_interesadas || null, f.entrada_riesgos || null, f.entrada_objetivos || null, f.entrada_recursos || null,
      f.salida_oportunidades || null, f.salida_cambios || null, f.salida_recursos || null,
      f.conclusion || null, f.proxima_revision || null, req.params.id);
  res.json({ ok: true });
}

function eliminarRevision(req, res) {
  db.prepare('UPDATE sgi_revision_direccion SET activo=0 WHERE id=?').run(req.params.id);
  res.json({ ok: true });
}

// ── OBJETIVOS SST ────────────────────────────────────────────

function obtenerObjetivosSst(req, res) {
  const rows = db.prepare('SELECT * FROM sgi_objetivos_sst WHERE activo=1 ORDER BY codigo').all();
  res.json(rows);
}

function crearObjetivoSst(req, res) {
  const { codigo, objetivo, indicador, linea_base, meta, unidad, valor_actual, responsable, fecha_inicio, fecha_compromiso, recursos, acciones, estado } = req.body;
  const stmt = db.prepare(`INSERT INTO sgi_objetivos_sst
    (codigo, objetivo, indicador, linea_base, meta, unidad, valor_actual, responsable, fecha_inicio, fecha_compromiso, recursos, acciones, estado)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const r = stmt.run(codigo, objetivo, indicador || null, linea_base ?? null, meta, unidad, valor_actual ?? null, responsable || null, fecha_inicio || null, fecha_compromiso || null, recursos || null, acciones || null, estado || 'En progreso');
  res.status(201).json({ id: r.lastInsertRowid });
}

function actualizarObjetivoSst(req, res) {
  const { codigo, objetivo, indicador, linea_base, meta, unidad, valor_actual, responsable, fecha_inicio, fecha_compromiso, recursos, acciones, estado } = req.body;
  db.prepare(`UPDATE sgi_objetivos_sst SET
    codigo=?, objetivo=?, indicador=?, linea_base=?, meta=?, unidad=?, valor_actual=?,
    responsable=?, fecha_inicio=?, fecha_compromiso=?, recursos=?, acciones=?, estado=?
    WHERE id=? AND activo=1`)
    .run(codigo, objetivo, indicador || null, linea_base ?? null, meta, unidad, valor_actual ?? null, responsable || null, fecha_inicio || null, fecha_compromiso || null, recursos || null, acciones || null, estado, req.params.id);
  res.json({ ok: true });
}

function eliminarObjetivoSst(req, res) {
  db.prepare('UPDATE sgi_objetivos_sst SET activo=0 WHERE id=?').run(req.params.id);
  res.json({ ok: true });
}

// ── CONTRATISTAS ─────────────────────────────────────────────

function obtenerContratistas(req, res) {
  const rows = db.prepare('SELECT * FROM sgi_contratistas WHERE activo=1 ORDER BY empresa').all();
  res.json(rows);
}

function crearContratista(req, res) {
  const { empresa, rut, rubro, contacto, telefono, n_trabajadores, doc_contrato, doc_seguro, doc_odi, doc_reglamento, doc_epps, doc_induccion, fecha_ingreso, fecha_termino, evaluacion, observaciones } = req.body;
  const stmt = db.prepare(`INSERT INTO sgi_contratistas
    (empresa, rut, rubro, contacto, telefono, n_trabajadores, doc_contrato, doc_seguro, doc_odi, doc_reglamento, doc_epps, doc_induccion, fecha_ingreso, fecha_termino, evaluacion, observaciones)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const r = stmt.run(empresa, rut || null, rubro || null, contacto || null, telefono || null, n_trabajadores || 0, doc_contrato || 'Pendiente', doc_seguro || 'Pendiente', doc_odi || 'Pendiente', doc_reglamento || 'Pendiente', doc_epps || 'Pendiente', doc_induccion || 'Pendiente', fecha_ingreso || null, fecha_termino || null, evaluacion || null, observaciones || null);
  res.status(201).json({ id: r.lastInsertRowid });
}

function actualizarContratista(req, res) {
  const { empresa, rut, rubro, contacto, telefono, n_trabajadores, doc_contrato, doc_seguro, doc_odi, doc_reglamento, doc_epps, doc_induccion, fecha_ingreso, fecha_termino, evaluacion, observaciones } = req.body;
  db.prepare(`UPDATE sgi_contratistas SET
    empresa=?, rut=?, rubro=?, contacto=?, telefono=?, n_trabajadores=?,
    doc_contrato=?, doc_seguro=?, doc_odi=?, doc_reglamento=?, doc_epps=?, doc_induccion=?,
    fecha_ingreso=?, fecha_termino=?, evaluacion=?, observaciones=?
    WHERE id=? AND activo=1`)
    .run(empresa, rut || null, rubro || null, contacto || null, telefono || null, n_trabajadores || 0, doc_contrato, doc_seguro, doc_odi, doc_reglamento, doc_epps, doc_induccion, fecha_ingreso || null, fecha_termino || null, evaluacion || null, observaciones || null, req.params.id);
  res.json({ ok: true });
}

function eliminarContratista(req, res) {
  db.prepare('UPDATE sgi_contratistas SET activo=0 WHERE id=?').run(req.params.id);
  res.json({ ok: true });
}

module.exports = {
  obtenerContexto, guardarContexto,
  obtenerPartesInteresadas, crearParteInteresada, actualizarParteInteresada, eliminarParteInteresada,
  obtenerFoda, crearFodaItem, actualizarFodaItem, eliminarFodaItem,
  obtenerRequisitosLegales, crearRequisitoLegal, actualizarRequisitoLegal, eliminarRequisitoLegal,
  obtenerAspectos, crearAspecto, actualizarAspecto, eliminarAspecto,
  obtenerResiduos, crearResiduo, actualizarResiduo, eliminarResiduo,
  obtenerConsumos, upsertConsumo, eliminarConsumo,
  obtenerProcesos, crearProceso, actualizarProceso, eliminarProceso,
  obtenerKpis, crearKpi, actualizarKpi, eliminarKpi, registrarMedicion, eliminarMedicion,
  obtenerNC, crearNC, actualizarNC, eliminarNC,
  obtenerSatisfaccion, crearSatisfaccion, actualizarSatisfaccion, eliminarSatisfaccion,
  obtenerAuditorias, crearAuditoria, actualizarAuditoria, eliminarAuditoria,
  obtenerRevisiones, crearRevision, actualizarRevision, eliminarRevision,
  obtenerObjetivosSst, crearObjetivoSst, actualizarObjetivoSst, eliminarObjetivoSst,
  obtenerContratistas, crearContratista, actualizarContratista, eliminarContratista,
  obtenerResumen,
};
