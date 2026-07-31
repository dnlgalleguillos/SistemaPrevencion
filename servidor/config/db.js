// ============================================================
// Conexión a la base de datos SQLite
// Inicializa el esquema y carga datos de prueba si la BD está vacía
// ============================================================
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');

const RUTA_BD = path.join(__dirname, '..', 'inspecciones.db');
const RUTA_SCHEMA = path.join(__dirname, '..', '..', 'base_datos', 'schema.sql');
const RUTA_DATOS_PRUEBA = path.join(__dirname, '..', '..', 'base_datos', 'datos_prueba.sql');
const RUTA_DATOS_PRUEBA_ACCIDENTES = path.join(__dirname, '..', '..', 'base_datos', 'datos_prueba_accidentes.sql');
const RUTA_DATOS_EPP = path.join(__dirname, '..', '..', 'base_datos', 'datos_prueba_epp.sql');
const RUTA_DATOS_MINSAL = path.join(__dirname, '..', '..', 'base_datos', 'datos_prueba_minsal.sql');
const RUTA_DATOS_MINSAL_EVAL = path.join(__dirname, '..', '..', 'base_datos', 'datos_prueba_minsal_evaluaciones.sql');
const RUTA_DATOS_RIOHS = path.join(__dirname, '..', '..', 'base_datos', 'datos_prueba_riohs.sql');
const RUTA_DATOS_IPER = path.join(__dirname, '..', '..', 'base_datos', 'datos_prueba_matriziper.sql');
const RUTA_DATOS_CPHS = path.join(__dirname, '..', '..', 'base_datos', 'datos_prueba_cphs.sql');
const RUTA_DATOS_CAP  = path.join(__dirname, '..', '..', 'base_datos', 'datos_prueba_capacitaciones.sql');
const RUTA_DATOS_SGI          = path.join(__dirname, '..', '..', 'base_datos', 'datos_prueba_sgi.sql');
const RUTA_DATOS_SGI_LEGAL    = path.join(__dirname, '..', '..', 'base_datos', 'datos_prueba_sgi_legal.sql');
const RUTA_DATOS_SGI_AMBIENTAL = path.join(__dirname, '..', '..', 'base_datos', 'datos_prueba_sgi_ambiental.sql');
const RUTA_DATOS_SGI_CALIDAD  = path.join(__dirname, '..', '..', 'base_datos', 'datos_prueba_sgi_calidad.sql');
const RUTA_DATOS_SGI_45001    = path.join(__dirname, '..', '..', 'base_datos', 'datos_prueba_sgi_45001.sql');
const RUTA_DATOS_SGI_FASE6    = path.join(__dirname, '..', '..', 'base_datos', 'datos_prueba_sgi_fase6.sql');
const RUTA_DATOS_PROCEDIMIENTOS = path.join(__dirname, '..', '..', 'base_datos', 'datos_prueba_procedimientos.sql');

const db = new Database(RUTA_BD);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Agrega una columna a una tabla ya existente si todavía no la tiene
// (CREATE TABLE IF NOT EXISTS no altera tablas creadas por versiones previas del schema)
function agregarColumnaSiNoExiste(tabla, columna, definicion) {
  const columnas = db.prepare(`PRAGMA table_info(${tabla})`).all();
  const existe = columnas.some((c) => c.name === columna);
  if (!existe) {
    db.exec(`ALTER TABLE ${tabla} ADD COLUMN ${columna} ${definicion}`);
  }
}

function inicializarBaseDeDatos() {
  // Crea las tablas si no existen
  const schema = fs.readFileSync(RUTA_SCHEMA, 'utf-8');
  db.exec(schema);

  // Migraciones sobre tablas ya existentes (procedimientos: generación con IA)
  agregarColumnaSiNoExiste('procedimientos', 'contenido_ia', 'TEXT');
  agregarColumnaSiNoExiste('procedimientos', 'generado_por_ia', 'INTEGER NOT NULL DEFAULT 0');

  // Carga los datos de prueba solo si la tabla de inspecciones está vacía
  const { total } = db.prepare('SELECT COUNT(*) AS total FROM inspecciones').get();
  if (total === 0) {
    const datosPrueba = fs.readFileSync(RUTA_DATOS_PRUEBA, 'utf-8');
    db.exec(datosPrueba);
    console.log('✓ Datos de prueba cargados correctamente.');
  }

  // Carga independiente: los datos de prueba de Accidentes se evalúan por
  // separado para que el módulo 2 funcione aunque la BD de inspecciones
  // ya tuviera datos cargados previamente.
  const { total: totalAccidentes } = db.prepare('SELECT COUNT(*) AS total FROM accidentes').get();
  if (totalAccidentes === 0) {
    const datosPruebaAccidentes = fs.readFileSync(RUTA_DATOS_PRUEBA_ACCIDENTES, 'utf-8');
    db.exec(datosPruebaAccidentes);
    console.log('✓ Datos de prueba de Accidentes cargados correctamente.');
  }

  const { total: totalEPP } = db.prepare('SELECT COUNT(*) AS total FROM epp_inventario').get();
  if (totalEPP === 0) {
    const datosEPP = fs.readFileSync(RUTA_DATOS_EPP, 'utf-8');
    db.exec(datosEPP);
    console.log('✓ Datos de prueba de EPP cargados correctamente.');
  }

  const { total: totalMinsal } = db.prepare('SELECT COUNT(*) AS total FROM minsal_protocolos').get();
  if (totalMinsal === 0) {
    const datosMinsal = fs.readFileSync(RUTA_DATOS_MINSAL, 'utf-8');
    db.exec(datosMinsal);
    console.log('✓ Datos de prueba de MINSAL cargados correctamente.');
  }

  const { total: totalMinsalEval } = db.prepare('SELECT COUNT(*) AS total FROM minsal_evaluaciones').get();
  if (totalMinsalEval === 0) {
    const datosMinsalEval = fs.readFileSync(RUTA_DATOS_MINSAL_EVAL, 'utf-8');
    db.exec(datosMinsalEval);
    console.log('✓ Datos de prueba de evaluaciones MINSAL cargados correctamente.');
  }

  const { total: totalRiohs } = db.prepare('SELECT COUNT(*) AS total FROM riohs_items').get();
  if (totalRiohs === 0) {
    const datosRiohs = fs.readFileSync(RUTA_DATOS_RIOHS, 'utf-8');
    db.exec(datosRiohs);
    console.log('✓ Datos iniciales de RIOHS y SST cargados correctamente.');
  }

  const { total: totalIPER } = db.prepare('SELECT COUNT(*) AS total FROM matrices_iper').get();
  if (totalIPER === 0) {
    const datosIPER = fs.readFileSync(RUTA_DATOS_IPER, 'utf-8');
    db.exec(datosIPER);
    console.log('✓ Datos de prueba de Matriz IPER cargados correctamente.');
  }

  const { total: totalCPHS } = db.prepare('SELECT COUNT(*) AS total FROM cphs_integrantes').get();
  if (totalCPHS === 0) {
    const datosCPHS = fs.readFileSync(RUTA_DATOS_CPHS, 'utf-8');
    db.exec(datosCPHS);
    console.log('✓ Datos iniciales de CPHS cargados correctamente.');
  }

  const { total: totalCap } = db.prepare('SELECT COUNT(*) AS total FROM cap_participantes').get();
  if (totalCap === 0) {
    const datosCap = fs.readFileSync(RUTA_DATOS_CAP, 'utf-8');
    db.exec(datosCap);
    console.log('✓ Datos iniciales de Capacitaciones cargados correctamente.');
  }

  const { total: totalSGI } = db.prepare('SELECT COUNT(*) AS total FROM sgi_partes_interesadas').get();
  if (totalSGI === 0) {
    const datosSGI = fs.readFileSync(RUTA_DATOS_SGI, 'utf-8');
    db.exec(datosSGI);
    console.log('✓ Datos iniciales de SGI cargados correctamente.');
  }

  const { total: totalSGILegal } = db.prepare('SELECT COUNT(*) AS total FROM sgi_requisitos_legales').get();
  if (totalSGILegal === 0) {
    const datosSGILegal = fs.readFileSync(RUTA_DATOS_SGI_LEGAL, 'utf-8');
    db.exec(datosSGILegal);
    console.log('✓ Datos iniciales de Matriz Legal SGI cargados correctamente.');
  }

  const { total: totalAspectos } = db.prepare('SELECT COUNT(*) AS total FROM sgi_aspectos_impactos').get();
  if (totalAspectos === 0) {
    const datosAmbiental = fs.readFileSync(RUTA_DATOS_SGI_AMBIENTAL, 'utf-8');
    db.exec(datosAmbiental);
    console.log('✓ Datos iniciales de Gestión Ambiental SGI cargados correctamente.');
  }

  const { total: totalProcesos } = db.prepare('SELECT COUNT(*) AS total FROM sgi_procesos').get();
  if (totalProcesos === 0) {
    const datosCalidad = fs.readFileSync(RUTA_DATOS_SGI_CALIDAD, 'utf-8');
    db.exec(datosCalidad);
    console.log('✓ Datos iniciales de Gestión Calidad SGI cargados correctamente.');
  }

  const { total: totalObjetivosSst } = db.prepare('SELECT COUNT(*) AS total FROM sgi_objetivos_sst').get();
  if (totalObjetivosSst === 0) {
    const datos45001 = fs.readFileSync(RUTA_DATOS_SGI_45001, 'utf-8');
    db.exec(datos45001);
    console.log('✓ Datos iniciales de ISO 45001 SST cargados correctamente.');
  }

  const { total: totalAuditorias } = db.prepare('SELECT COUNT(*) AS total FROM sgi_auditorias').get();
  if (totalAuditorias === 0) {
    const datosFase6 = fs.readFileSync(RUTA_DATOS_SGI_FASE6, 'utf-8');
    db.exec(datosFase6);
    console.log('✓ Datos iniciales de Auditorías y Revisión por la Dirección cargados correctamente.');
  }

  const { total: totalProcedimientos } = db.prepare('SELECT COUNT(*) AS total FROM procedimientos_carpetas').get();
  if (totalProcedimientos === 0) {
    const datosProcedimientos = fs.readFileSync(RUTA_DATOS_PROCEDIMIENTOS, 'utf-8');
    db.exec(datosProcedimientos);
    console.log('✓ Datos iniciales de Procedimientos de Trabajo cargados correctamente.');
  }
}

module.exports = { db, inicializarBaseDeDatos };
