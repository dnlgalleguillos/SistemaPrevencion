// ============================================================
// Modelo de datos: Accidentes e Incidentes (Módulo 2)
// ============================================================
const { db } = require('../config/db');
const { INDICADORES_DS67 } = require('../config/constantes');

function construirFiltros(filtros = {}) {
  const condiciones = [];
  const parametros = {};

  if (filtros.tipoEvento) {
    condiciones.push('tipo_evento = @tipoEvento');
    parametros.tipoEvento = filtros.tipoEvento;
  }
  if (filtros.mes) {
    condiciones.push("strftime('%Y-%m', fecha) = @mes");
    parametros.mes = filtros.mes;
  }
  if (filtros.sector) {
    condiciones.push('sector_ocurrencia = @sector');
    parametros.sector = filtros.sector;
  }
  if (filtros.estado) {
    condiciones.push('estado = @estado');
    parametros.estado = filtros.estado;
  }

  const clausula = condiciones.length ? `WHERE ${condiciones.join(' AND ')}` : '';
  return { clausula, parametros };
}

function listar(filtros = {}) {
  const { clausula, parametros } = construirFiltros(filtros);
  const sql = `
    SELECT a.*,
      (SELECT COUNT(*) FROM acciones_correctivas ac WHERE ac.accidente_id = a.id AND ac.estado != 'cerrada') AS acciones_abiertas
    FROM accidentes a
    ${clausula}
    ORDER BY a.fecha DESC, a.hora DESC
  `;
  return db.prepare(sql).all(parametros);
}

function obtenerPorId(id) {
  const accidente = db.prepare('SELECT * FROM accidentes WHERE id = ?').get(id);
  if (!accidente) return null;

  const investigacion = db.prepare('SELECT * FROM investigaciones WHERE accidente_id = ?').get(id) || null;
  const accionesCorrectivas = db
    .prepare('SELECT * FROM acciones_correctivas WHERE accidente_id = ? ORDER BY created_at ASC')
    .all(id);

  return { ...accidente, investigacion, accionesCorrectivas };
}

function crear(datos) {
  const resultado = db
    .prepare(`
      INSERT INTO accidentes
        (fecha, hora, tipo_evento, trabajador_nombre, trabajador_rut, trabajador_cargo,
         es_contratista, empresa_contratista, sector_ocurrencia, descripcion_hecho, testigos,
         atencion_medica, dias_perdidos, derivacion_mutualidad, mutualidad_nombre, fotos,
         observaciones_adicionales, estado)
      VALUES
        (@fecha, @hora, @tipo_evento, @trabajador_nombre, @trabajador_rut, @trabajador_cargo,
         @es_contratista, @empresa_contratista, @sector_ocurrencia, @descripcion_hecho, @testigos,
         @atencion_medica, @dias_perdidos, @derivacion_mutualidad, @mutualidad_nombre, @fotos,
         @observaciones_adicionales, @estado)
    `)
    .run({
      fecha: datos.fecha,
      hora: datos.hora,
      tipo_evento: datos.tipo_evento,
      trabajador_nombre: datos.trabajador_nombre,
      trabajador_rut: datos.trabajador_rut,
      trabajador_cargo: datos.trabajador_cargo,
      es_contratista: datos.es_contratista ? 1 : 0,
      empresa_contratista: datos.empresa_contratista || null,
      sector_ocurrencia: datos.sector_ocurrencia,
      descripcion_hecho: datos.descripcion_hecho,
      testigos: datos.testigos || null,
      atencion_medica: datos.atencion_medica || null,
      dias_perdidos: datos.dias_perdidos || 0,
      derivacion_mutualidad: datos.derivacion_mutualidad ? 1 : 0,
      mutualidad_nombre: datos.mutualidad_nombre || null,
      fotos: datos.fotos || null,
      observaciones_adicionales: datos.observaciones_adicionales || null,
      estado: datos.estado || 'abierto',
    });

  return resultado.lastInsertRowid;
}

function actualizar(id, datos) {
  db.prepare(`
    UPDATE accidentes
    SET fecha = @fecha, hora = @hora, tipo_evento = @tipo_evento,
        trabajador_nombre = @trabajador_nombre, trabajador_rut = @trabajador_rut,
        trabajador_cargo = @trabajador_cargo, es_contratista = @es_contratista,
        empresa_contratista = @empresa_contratista, sector_ocurrencia = @sector_ocurrencia,
        descripcion_hecho = @descripcion_hecho, testigos = @testigos,
        atencion_medica = @atencion_medica, dias_perdidos = @dias_perdidos,
        derivacion_mutualidad = @derivacion_mutualidad, mutualidad_nombre = @mutualidad_nombre,
        fotos = COALESCE(@fotos, fotos), observaciones_adicionales = @observaciones_adicionales,
        estado = @estado
    WHERE id = @id
  `).run({
    id,
    fecha: datos.fecha,
    hora: datos.hora,
    tipo_evento: datos.tipo_evento,
    trabajador_nombre: datos.trabajador_nombre,
    trabajador_rut: datos.trabajador_rut,
    trabajador_cargo: datos.trabajador_cargo,
    es_contratista: datos.es_contratista ? 1 : 0,
    empresa_contratista: datos.empresa_contratista || null,
    sector_ocurrencia: datos.sector_ocurrencia,
    descripcion_hecho: datos.descripcion_hecho,
    testigos: datos.testigos || null,
    atencion_medica: datos.atencion_medica || null,
    dias_perdidos: datos.dias_perdidos || 0,
    derivacion_mutualidad: datos.derivacion_mutualidad ? 1 : 0,
    mutualidad_nombre: datos.mutualidad_nombre || null,
    fotos: datos.fotos || null,
    observaciones_adicionales: datos.observaciones_adicionales || null,
    estado: datos.estado,
  });
}

function actualizarEstado(id, estado) {
  db.prepare('UPDATE accidentes SET estado = @estado WHERE id = @id').run({ id, estado });
}

function eliminar(id) {
  db.prepare('DELETE FROM accidentes WHERE id = ?').run(id);
}

// Conteo de eventos del mes agrupados por tipo (para las cards del dashboard)
function contarPorTipoMes(mes) {
  const filas = db
    .prepare(`
      SELECT tipo_evento, COUNT(*) AS total
      FROM accidentes
      WHERE strftime('%Y-%m', fecha) = @mes
      GROUP BY tipo_evento
    `)
    .all({ mes: mes || mesActual() });

  const conteo = { accidente: 0, incidente: 0, casi_accidente: 0, enfermedad_profesional: 0 };
  filas.forEach((fila) => { conteo[fila.tipo_evento] = fila.total; });
  return conteo;
}

function sumarDiasPerdidos(mes) {
  return db
    .prepare(`SELECT COALESCE(SUM(dias_perdidos), 0) AS total FROM accidentes WHERE strftime('%Y-%m', fecha) = @mes`)
    .get({ mes: mes || mesActual() }).total;
}

function mesActual() {
  return db.prepare(`SELECT strftime('%Y-%m', 'now', 'localtime') AS mes`).get().mes;
}

function mesAnterior(mes) {
  return db
    .prepare(`SELECT strftime('%Y-%m', date(@mes || '-01', '-1 month')) AS mes`)
    .get({ mes: mes || mesActual() }).mes;
}

// Tendencia de los últimos N meses (incluyendo el actual) para el gráfico de línea
function tendenciaMensual(meses = 6) {
  const filas = db
    .prepare(`
      SELECT strftime('%Y-%m', fecha) AS mes,
        SUM(CASE WHEN tipo_evento = 'accidente' THEN 1 ELSE 0 END) AS accidentes,
        SUM(CASE WHEN tipo_evento = 'incidente' THEN 1 ELSE 0 END) AS incidentes
      FROM accidentes
      WHERE fecha >= date('now', 'localtime', 'start of month', '-' || (@meses - 1) || ' months')
      GROUP BY mes
      ORDER BY mes ASC
    `)
    .all({ meses });

  // Completa los meses sin eventos para que el gráfico no tenga huecos
  const resultado = [];
  for (let i = meses - 1; i >= 0; i -= 1) {
    const mes = db.prepare(`SELECT strftime('%Y-%m', date('now', 'localtime', '-' || @i || ' months')) AS mes`).get({ i }).mes;
    const fila = filas.find((f) => f.mes === mes);
    resultado.push({ mes, accidentes: fila ? fila.accidentes : 0, incidentes: fila ? fila.incidentes : 0 });
  }
  return resultado;
}

function ultimosEventos(limite = 5) {
  return db
    .prepare(`
      SELECT a.*,
        (SELECT por_que_5 FROM investigaciones inv WHERE inv.accidente_id = a.id) AS tiene_causa_raiz
      FROM accidentes a
      ORDER BY a.created_at DESC
      LIMIT ?
    `)
    .all(limite);
}

// Indicadores DS 67 (tasa de accidentabilidad, índice de frecuencia, índice de gravedad)
function calcularIndicadores({ numAccidentes, diasPerdidos, horasTrabajadas }) {
  const { trabajadoresPromedio } = INDICADORES_DS67;
  return {
    tasaAccidentabilidad: Number(((numAccidentes * 100) / trabajadoresPromedio).toFixed(2)),
    indiceFrecuencia: Number(((numAccidentes * 1000000) / horasTrabajadas).toFixed(2)),
    indiceGravedad: Number(((diasPerdidos * 1000000) / horasTrabajadas).toFixed(2)),
    totalAccidentes: numAccidentes,
    diasPerdidos,
  };
}

function calcularSemaforo(valor, meta) {
  if (valor <= meta) return 'verde';
  if (valor <= meta * 1.15) return 'amarillo';
  return 'rojo';
}

function estadisticasDS67() {
  const { horasTrabajadasMes, metaTasaAccidentabilidad, metaIndiceFrecuencia, metaIndiceGravedad } = INDICADORES_DS67;
  const mesActualStr = mesActual();
  const mesAnteriorStr = mesAnterior(mesActualStr);
  const anioActual = mesActualStr.slice(0, 4);

  const totalesMes = (mes) => {
    const numAccidentes = db
      .prepare(`SELECT COUNT(*) AS total FROM accidentes WHERE tipo_evento = 'accidente' AND strftime('%Y-%m', fecha) = @mes`)
      .get({ mes }).total;
    const diasPerdidos = sumarDiasPerdidos(mes);
    return calcularIndicadores({ numAccidentes, diasPerdidos, horasTrabajadas: horasTrabajadasMes });
  };

  const totalesAnio = (anio) => {
    const numAccidentes = db
      .prepare(`SELECT COUNT(*) AS total FROM accidentes WHERE tipo_evento = 'accidente' AND strftime('%Y', fecha) = @anio`)
      .get({ anio }).total;
    const diasPerdidos = db
      .prepare(`SELECT COALESCE(SUM(dias_perdidos), 0) AS total FROM accidentes WHERE strftime('%Y', fecha) = @anio`)
      .get({ anio }).total;
    return calcularIndicadores({ numAccidentes, diasPerdidos, horasTrabajadas: horasTrabajadasMes * 12 });
  };

  const mesActualDatos = totalesMes(mesActualStr);
  const mesAnteriorDatos = totalesMes(mesAnteriorStr);
  const anualDatos = totalesAnio(anioActual);

  return {
    mes: mesActualStr,
    mesActual: mesActualDatos,
    mesAnterior: mesAnteriorDatos,
    anual: anualDatos,
    metas: { metaTasaAccidentabilidad, metaIndiceFrecuencia, metaIndiceGravedad },
    semaforo: {
      tasaAccidentabilidad: calcularSemaforo(mesActualDatos.tasaAccidentabilidad, metaTasaAccidentabilidad),
      indiceFrecuencia: calcularSemaforo(mesActualDatos.indiceFrecuencia, metaIndiceFrecuencia),
      indiceGravedad: calcularSemaforo(mesActualDatos.indiceGravedad, metaIndiceGravedad),
    },
  };
}

function resumenDashboard() {
  const mes = mesActual();
  const porTipo = contarPorTipoMes(mes);
  const diasPerdidos = sumarDiasPerdidos(mes);
  const indicadores = calcularIndicadores({
    numAccidentes: porTipo.accidente,
    diasPerdidos,
    horasTrabajadas: INDICADORES_DS67.horasTrabajadasMes,
  });

  return {
    mes,
    totalAccidentes: porTipo.accidente,
    totalIncidentes: porTipo.incidente,
    totalCasiAccidentes: porTipo.casi_accidente,
    totalEnfermedadesProfesionales: porTipo.enfermedad_profesional,
    diasPerdidos,
    tasaAccidentabilidad: indicadores.tasaAccidentabilidad,
    indiceFrecuencia: indicadores.indiceFrecuencia,
    tendenciaMensual: tendenciaMensual(6),
    ultimosEventos: ultimosEventos(5),
  };
}

module.exports = {
  listar,
  obtenerPorId,
  crear,
  actualizar,
  actualizarEstado,
  eliminar,
  contarPorTipoMes,
  sumarDiasPerdidos,
  tendenciaMensual,
  ultimosEventos,
  resumenDashboard,
  estadisticasDS67,
  mesActual,
};
