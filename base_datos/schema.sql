-- ============================================================
-- ESQUEMA DE BASE DE DATOS
-- Módulo de Inspecciones de Seguridad - Gestión de Seguridad
-- Motor: SQLite 3
-- ============================================================

-- Tabla de inspecciones realizadas o programadas
CREATE TABLE IF NOT EXISTS inspecciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha TEXT NOT NULL,                 -- fecha de la inspección (YYYY-MM-DD)
  hora TEXT NOT NULL,                  -- hora de la inspección (HH:MM)
  sector TEXT NOT NULL,                -- sector inspeccionado
  tipo TEXT NOT NULL,                  -- planeada / no_planeada / seguimiento
  inspector_nombre TEXT NOT NULL,      -- nombre del inspector responsable
  observaciones TEXT,                  -- observaciones generales de cierre
  firma_inspector TEXT,                -- firma del inspector (imagen base64)
  -- Nota: se agrega el estado "programada" como extensión necesaria para
  -- soportar el widget de "próximas inspecciones programadas" del dashboard,
  -- además de los estados borrador/finalizada solicitados originalmente.
  estado TEXT NOT NULL DEFAULT 'borrador'
    CHECK (estado IN ('programada', 'borrador', 'finalizada')),
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- Tabla de hallazgos detectados durante una inspección
CREATE TABLE IF NOT EXISTS hallazgos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  inspeccion_id INTEGER NOT NULL,
  descripcion TEXT NOT NULL,
  nivel_riesgo TEXT NOT NULL
    CHECK (nivel_riesgo IN ('critico', 'importante', 'menor')),
  foto_path TEXT,                      -- ruta de la foto del hallazgo
  area_responsable TEXT NOT NULL,      -- área que debe corregir
  responsable_nombre TEXT NOT NULL,    -- persona responsable de corregir
  plazo_correccion TEXT NOT NULL,      -- fecha límite de corrección (YYYY-MM-DD)
  normativa TEXT,                      -- normativa infringida (opcional)
  estado TEXT NOT NULL DEFAULT 'abierto'
    CHECK (estado IN ('abierto', 'en_proceso', 'cerrado')),
  accion_correctiva TEXT,              -- descripción de la corrección aplicada
  foto_cierre_path TEXT,               -- foto de evidencia del cierre
  fecha_cierre TEXT,                   -- fecha real de cierre
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  FOREIGN KEY (inspeccion_id) REFERENCES inspecciones(id) ON DELETE CASCADE
);

-- Índices para acelerar filtros frecuentes
CREATE INDEX IF NOT EXISTS idx_hallazgos_inspeccion ON hallazgos(inspeccion_id);
CREATE INDEX IF NOT EXISTS idx_hallazgos_estado ON hallazgos(estado);
CREATE INDEX IF NOT EXISTS idx_hallazgos_riesgo ON hallazgos(nivel_riesgo);
CREATE INDEX IF NOT EXISTS idx_inspecciones_fecha ON inspecciones(fecha);
CREATE INDEX IF NOT EXISTS idx_inspecciones_estado ON inspecciones(estado);

-- ============================================================
-- MÓDULO 2: Gestión de Accidentes e Incidentes
-- Tablas independientes del módulo de Inspecciones (no se
-- modifica ni se referencia ninguna tabla anterior)
-- ============================================================

-- Tabla de eventos: accidentes, incidentes, casi accidentes y enfermedades profesionales
CREATE TABLE IF NOT EXISTS accidentes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha TEXT NOT NULL,                 -- fecha del evento (YYYY-MM-DD)
  hora TEXT NOT NULL,                  -- hora del evento (HH:MM)
  tipo_evento TEXT NOT NULL
    CHECK (tipo_evento IN ('accidente', 'incidente', 'casi_accidente', 'enfermedad_profesional')),
  trabajador_nombre TEXT NOT NULL,
  trabajador_rut TEXT NOT NULL,
  trabajador_cargo TEXT NOT NULL,
  es_contratista INTEGER NOT NULL DEFAULT 0,   -- boolean: 0 = propio, 1 = contratista
  empresa_contratista TEXT,                    -- solo si es_contratista = 1
  sector_ocurrencia TEXT NOT NULL,             -- mismo desplegable de sectores de inspecciones
  descripcion_hecho TEXT NOT NULL,
  testigos TEXT,
  atencion_medica TEXT,
  dias_perdidos INTEGER NOT NULL DEFAULT 0,
  derivacion_mutualidad INTEGER NOT NULL DEFAULT 0,  -- boolean: derivación a mutualidad
  mutualidad_nombre TEXT,                            -- solo si derivacion_mutualidad = 1
  fotos TEXT,                                  -- JSON con hasta 4 rutas públicas /uploads/accidentes/...
  observaciones_adicionales TEXT,
  estado TEXT NOT NULL DEFAULT 'abierto'
    CHECK (estado IN ('abierto', 'investigado', 'cerrado')),
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

-- Tabla de investigación de causas (1 a 1 con accidentes): 5 porqués e Ishikawa
CREATE TABLE IF NOT EXISTS investigaciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  accidente_id INTEGER NOT NULL UNIQUE,
  metodo TEXT CHECK (metodo IN ('5_porques', 'ishikawa')),
  por_que_1 TEXT,
  por_que_2 TEXT,
  por_que_3 TEXT,
  por_que_4 TEXT,
  por_que_5 TEXT,
  causa_raiz TEXT,
  plan_accion TEXT,                    -- plan de acción correctiva derivado de la causa raíz
  ishikawa_mano_obra TEXT,
  ishikawa_maquina TEXT,
  ishikawa_metodo TEXT,
  ishikawa_material TEXT,
  ishikawa_medio_ambiente TEXT,
  ishikawa_medicion TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  FOREIGN KEY (accidente_id) REFERENCES accidentes(id) ON DELETE CASCADE
);

-- Tabla de acciones correctivas derivadas de la investigación de un accidente
CREATE TABLE IF NOT EXISTS acciones_correctivas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  accidente_id INTEGER NOT NULL,
  descripcion TEXT NOT NULL,
  responsable TEXT NOT NULL,
  plazo TEXT NOT NULL,                 -- fecha límite (YYYY-MM-DD)
  estado TEXT NOT NULL DEFAULT 'abierta'
    CHECK (estado IN ('abierta', 'en_proceso', 'cerrada')),
  evidencia_cierre TEXT,
  fecha_cierre TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  FOREIGN KEY (accidente_id) REFERENCES accidentes(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_accidentes_fecha ON accidentes(fecha);
CREATE INDEX IF NOT EXISTS idx_accidentes_tipo_evento ON accidentes(tipo_evento);
CREATE INDEX IF NOT EXISTS idx_accidentes_estado ON accidentes(estado);
CREATE INDEX IF NOT EXISTS idx_investigaciones_accidente ON investigaciones(accidente_id);
CREATE INDEX IF NOT EXISTS idx_acciones_correctivas_accidente ON acciones_correctivas(accidente_id);
CREATE INDEX IF NOT EXISTS idx_acciones_correctivas_estado ON acciones_correctivas(estado);

-- ============================================================
-- MÓDULO 3: Administración de EPP
-- ============================================================

CREATE TABLE IF NOT EXISTS epp_inventario (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tipo TEXT NOT NULL,
  descripcion TEXT NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  talla TEXT,
  fecha_vencimiento TEXT,
  es_obligatorio_calama INTEGER NOT NULL DEFAULT 0,
  nota TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS epp_entregas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  trabajador_nombre TEXT NOT NULL,
  trabajador_rut TEXT NOT NULL,
  trabajador_cargo TEXT,
  epp_tipo TEXT NOT NULL,
  talla TEXT,
  cantidad INTEGER NOT NULL DEFAULT 1,
  fecha_entrega TEXT NOT NULL,
  fecha_proxima_revision TEXT,
  estado TEXT NOT NULL DEFAULT 'vigente'
    CHECK (estado IN ('vigente', 'por_vencer', 'vencido')),
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE INDEX IF NOT EXISTS idx_epp_entregas_trabajador ON epp_entregas(trabajador_rut);
CREATE INDEX IF NOT EXISTS idx_epp_entregas_estado ON epp_entregas(estado);

-- ============================================================
-- MÓDULO 4: Protocolos MINSAL
-- ============================================================

CREATE TABLE IF NOT EXISTS minsal_protocolos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo TEXT NOT NULL UNIQUE,
  nombre TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'activo'
    CHECK (estado IN ('activo', 'pendiente', 'condicional')),
  ultima_aplicacion TEXT,
  proxima_aplicacion TEXT,
  trabajadores_expuestos TEXT,
  observaciones TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS minsal_evaluaciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  protocolo_id INTEGER NOT NULL,
  trabajador_nombre TEXT NOT NULL,
  trabajador_rut TEXT NOT NULL,
  fecha_evaluacion TEXT NOT NULL,
  resultado TEXT,
  observaciones TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  FOREIGN KEY (protocolo_id) REFERENCES minsal_protocolos(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_minsal_evaluaciones_protocolo ON minsal_evaluaciones(protocolo_id);

-- ============================================================
-- MÓDULO 5: RIOHS y Sistema Documental SST
-- ============================================================

CREATE TABLE IF NOT EXISTS riohs_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero INTEGER NOT NULL,
  titulo TEXT NOT NULL,
  estado TEXT NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('vigente', 'pendiente', 'vencido')),
  fecha_actualizacion TEXT,
  fecha_vencimiento TEXT,
  url_documento TEXT,
  version TEXT,
  responsable TEXT,
  observaciones TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS sst_carpetas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero INTEGER NOT NULL,
  nombre TEXT NOT NULL,
  color TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sst_documentos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  carpeta_id INTEGER NOT NULL,
  nombre TEXT NOT NULL,
  disponible INTEGER NOT NULL DEFAULT 0,
  fecha_version TEXT,
  url_referencia TEXT,
  observaciones TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  FOREIGN KEY (carpeta_id) REFERENCES sst_carpetas(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_riohs_items_numero ON riohs_items(numero);
CREATE INDEX IF NOT EXISTS idx_sst_documentos_carpeta ON sst_documentos(carpeta_id);

-- Archivos adjuntos con historial de versiones (ítems RIOHS)
CREATE TABLE IF NOT EXISTS riohs_archivos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id INTEGER NOT NULL,
  nombre_original TEXT NOT NULL,
  nombre_guardado TEXT NOT NULL,
  url TEXT NOT NULL,
  tamaño_bytes INTEGER NOT NULL,
  tipo_mime TEXT NOT NULL,
  version TEXT,
  fecha_vigencia TEXT,
  observaciones TEXT,
  es_actual INTEGER NOT NULL DEFAULT 1,
  subido_por TEXT NOT NULL DEFAULT 'Daniel',
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  FOREIGN KEY (item_id) REFERENCES riohs_items(id) ON DELETE CASCADE
);

-- Archivos adjuntos con historial de versiones (documentos SST)
CREATE TABLE IF NOT EXISTS sst_archivos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  documento_id INTEGER NOT NULL,
  nombre_original TEXT NOT NULL,
  nombre_guardado TEXT NOT NULL,
  url TEXT NOT NULL,
  tamaño_bytes INTEGER NOT NULL,
  tipo_mime TEXT NOT NULL,
  version TEXT,
  fecha_vigencia TEXT,
  observaciones TEXT,
  es_actual INTEGER NOT NULL DEFAULT 1,
  subido_por TEXT NOT NULL DEFAULT 'Daniel',
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  FOREIGN KEY (documento_id) REFERENCES sst_documentos(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_riohs_archivos_item ON riohs_archivos(item_id);
CREATE INDEX IF NOT EXISTS idx_sst_archivos_documento ON sst_archivos(documento_id);

-- ============================================================
-- MÓDULO 6: Matriz IPER — Identificación de Peligros y
-- Evaluación de Riesgos (DS N°44 · Ley 16.744)
-- ============================================================

CREATE TABLE IF NOT EXISTS matrices_iper (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  area TEXT NOT NULL,
  cargo TEXT NOT NULL,
  actividad TEXT NOT NULL,
  hombres INTEGER NOT NULL DEFAULT 0,
  mujeres INTEGER NOT NULL DEFAULT 0,
  embarazadas INTEGER NOT NULL DEFAULT 0,
  condiciones_especiales TEXT NOT NULL DEFAULT '[]',
  generado_por_ia INTEGER NOT NULL DEFAULT 0,
  estado TEXT NOT NULL DEFAULT 'vigente'
    CHECK (estado IN ('vigente', 'revision', 'vencida')),
  responsable TEXT NOT NULL DEFAULT 'Daniel Galleguillos Cruz',
  alerta_calama TEXT,
  recomendaciones TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS peligros_iper (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  matriz_id INTEGER NOT NULL,
  tipo_peligro TEXT NOT NULL,
  fuente_peligro TEXT NOT NULL,
  riesgo_asociado TEXT NOT NULL,
  personas_expuestas TEXT NOT NULL,
  considera_genero INTEGER NOT NULL DEFAULT 0,
  nota_genero TEXT,
  probabilidad INTEGER NOT NULL DEFAULT 1 CHECK (probabilidad BETWEEN 1 AND 3),
  probabilidad_label TEXT NOT NULL DEFAULT 'Baja',
  consecuencia INTEGER NOT NULL DEFAULT 1 CHECK (consecuencia BETWEEN 1 AND 3),
  consecuencia_label TEXT NOT NULL DEFAULT 'Leve',
  nivel_riesgo INTEGER NOT NULL DEFAULT 1,
  clasificacion TEXT NOT NULL DEFAULT 'Bajo',
  controles_existentes TEXT NOT NULL DEFAULT '',
  jerarquia_eliminar TEXT,
  jerarquia_sustituir TEXT,
  jerarquia_ingenieria TEXT,
  jerarquia_administrativo TEXT NOT NULL DEFAULT '',
  jerarquia_epp TEXT NOT NULL DEFAULT '',
  normativa TEXT NOT NULL DEFAULT '',
  plazo_implementacion TEXT NOT NULL DEFAULT '30 días',
  responsable_sugerido TEXT NOT NULL DEFAULT 'Supervisor de área',
  control_implementado INTEGER NOT NULL DEFAULT 0,
  fecha_implementacion TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  FOREIGN KEY (matriz_id) REFERENCES matrices_iper(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_matrices_iper_area ON matrices_iper(area);
CREATE INDEX IF NOT EXISTS idx_matrices_iper_estado ON matrices_iper(estado);
CREATE INDEX IF NOT EXISTS idx_peligros_iper_matriz ON peligros_iper(matriz_id);
CREATE INDEX IF NOT EXISTS idx_peligros_iper_clasificacion ON peligros_iper(clasificacion);

-- ============================================================
-- MÓDULO 7: Comité Paritario de Higiene y Seguridad (CPHS)
-- Ley 16.744 · DS N°54 · DS N°44
-- ============================================================

CREATE TABLE IF NOT EXISTS cphs_integrantes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  rut TEXT NOT NULL,
  cargo_empresa TEXT NOT NULL,
  rol_cphs TEXT NOT NULL CHECK (rol_cphs IN ('presidente','secretario','titular','suplente')),
  tipo TEXT NOT NULL CHECK (tipo IN ('empresa','trabajador')),
  es_titular INTEGER NOT NULL DEFAULT 1,
  fecha_inicio TEXT NOT NULL,
  fecha_termino TEXT NOT NULL,
  activo INTEGER NOT NULL DEFAULT 1,
  foto_path TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS cphs_actas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero_acta INTEGER NOT NULL UNIQUE,
  tipo TEXT NOT NULL DEFAULT 'ordinaria' CHECK (tipo IN ('ordinaria','extraordinaria')),
  motivo_extraordinaria TEXT,
  fecha_reunion TEXT NOT NULL,
  hora_inicio TEXT NOT NULL DEFAULT '09:00',
  hora_termino TEXT,
  lugar TEXT NOT NULL DEFAULT 'Sala de reuniones, Empresa Retail Calama',
  quorum INTEGER NOT NULL DEFAULT 0,
  total_integrantes INTEGER NOT NULL DEFAULT 6,
  quorum_valido INTEGER NOT NULL DEFAULT 0,
  observaciones TEXT,
  fecha_proxima_reunion TEXT,
  presidente_nombre TEXT NOT NULL DEFAULT 'Carlos Mendoza Rivas',
  secretario_nombre TEXT NOT NULL DEFAULT 'María González López',
  estado TEXT NOT NULL DEFAULT 'borrador' CHECK (estado IN ('borrador','completa')),
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS cphs_asistencia (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  acta_id INTEGER NOT NULL,
  integrante_id INTEGER NOT NULL,
  asistio INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (acta_id) REFERENCES cphs_actas(id) ON DELETE CASCADE,
  FOREIGN KEY (integrante_id) REFERENCES cphs_integrantes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cphs_temas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  acta_id INTEGER NOT NULL,
  numero_tema INTEGER NOT NULL,
  descripcion TEXT NOT NULL,
  responsable TEXT NOT NULL DEFAULT '',
  observaciones TEXT NOT NULL DEFAULT '',
  FOREIGN KEY (acta_id) REFERENCES cphs_actas(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS cphs_acuerdos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  acta_id INTEGER NOT NULL,
  numero_acuerdo INTEGER NOT NULL,
  descripcion TEXT NOT NULL,
  responsable TEXT NOT NULL,
  plazo TEXT NOT NULL,
  prioridad TEXT NOT NULL DEFAULT 'media' CHECK (prioridad IN ('alta','media','baja')),
  estado TEXT NOT NULL DEFAULT 'pendiente'
    CHECK (estado IN ('pendiente','en_proceso','implementado','vencido')),
  porcentaje_avance INTEGER NOT NULL DEFAULT 0,
  descripcion_avance TEXT,
  foto_evidencia_path TEXT,
  fecha_implementacion TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE TABLE IF NOT EXISTS cphs_programa (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mes INTEGER NOT NULL CHECK (mes BETWEEN 1 AND 12),
  año INTEGER NOT NULL,
  tipo_actividad TEXT NOT NULL,
  descripcion TEXT NOT NULL,
  responsable TEXT NOT NULL DEFAULT 'CPHS',
  realizado INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime'))
);

CREATE INDEX IF NOT EXISTS idx_cphs_actas_numero ON cphs_actas(numero_acta);
CREATE INDEX IF NOT EXISTS idx_cphs_asistencia_acta ON cphs_asistencia(acta_id);
CREATE INDEX IF NOT EXISTS idx_cphs_temas_acta ON cphs_temas(acta_id);
CREATE INDEX IF NOT EXISTS idx_cphs_acuerdos_acta ON cphs_acuerdos(acta_id);
CREATE INDEX IF NOT EXISTS idx_cphs_acuerdos_estado ON cphs_acuerdos(estado);
CREATE INDEX IF NOT EXISTS idx_cphs_programa_año ON cphs_programa(año);

-- ============================================================
-- MÓDULO 8: Capacitaciones SST
-- DS N°40 · Ley 16.744 · Ley 21.643
-- ============================================================

CREATE TABLE IF NOT EXISTS cap_capacitaciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo TEXT NOT NULL,
  descripcion TEXT,
  tipo TEXT NOT NULL DEFAULT 'obligatoria'
    CHECK(tipo IN ('induccion','obligatoria','especifica','charla','taller','simulacro')),
  modalidad TEXT NOT NULL DEFAULT 'presencial'
    CHECK(modalidad IN ('presencial','online','mixta')),
  relator TEXT,
  empresa_relator TEXT,
  duracion_horas REAL,
  fecha_programada TEXT,
  hora_inicio TEXT,
  hora_termino TEXT,
  lugar TEXT DEFAULT 'Sala de Capacitaciones, Empresa Retail Calama',
  estado TEXT NOT NULL DEFAULT 'programada'
    CHECK(estado IN ('programada','realizada','cancelada','postergada')),
  año INTEGER NOT NULL,
  mes INTEGER NOT NULL CHECK(mes BETWEEN 1 AND 12),
  marco_legal TEXT,
  observaciones TEXT,
  created_at TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS cap_participantes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  rut TEXT NOT NULL UNIQUE,
  cargo TEXT,
  area TEXT,
  email TEXT,
  activo INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT (datetime('now','localtime'))
);

CREATE TABLE IF NOT EXISTS cap_asistencia (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  capacitacion_id INTEGER NOT NULL REFERENCES cap_capacitaciones(id) ON DELETE CASCADE,
  participante_id INTEGER NOT NULL REFERENCES cap_participantes(id) ON DELETE CASCADE,
  asistio INTEGER NOT NULL DEFAULT 0,
  observaciones TEXT,
  created_at TEXT DEFAULT (datetime('now','localtime')),
  UNIQUE(capacitacion_id, participante_id)
);

CREATE TABLE IF NOT EXISTS cap_evaluaciones (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  capacitacion_id INTEGER NOT NULL REFERENCES cap_capacitaciones(id) ON DELETE CASCADE,
  participante_id INTEGER NOT NULL REFERENCES cap_participantes(id) ON DELETE CASCADE,
  nota INTEGER CHECK(nota BETWEEN 0 AND 100),
  aprobado INTEGER,
  observaciones TEXT,
  created_at TEXT DEFAULT (datetime('now','localtime')),
  UNIQUE(capacitacion_id, participante_id)
);

CREATE INDEX IF NOT EXISTS idx_cap_cap_año ON cap_capacitaciones(año);
CREATE INDEX IF NOT EXISTS idx_cap_cap_estado ON cap_capacitaciones(estado);
CREATE INDEX IF NOT EXISTS idx_cap_asistencia_cap ON cap_asistencia(capacitacion_id);
CREATE INDEX IF NOT EXISTS idx_cap_evaluaciones_cap ON cap_evaluaciones(capacitacion_id);

-- ============================================================
-- SGI — Sistema de Gestión Integrado (ISO 9001 / 14001 / 45001)
-- Fase 1: Contexto organizacional + Partes interesadas + FODA
-- ============================================================

CREATE TABLE IF NOT EXISTS sgi_contexto (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mision TEXT,
  vision TEXT,
  alcance TEXT,
  politica_calidad TEXT,
  politica_ambiental TEXT,
  politica_sst TEXT,
  fecha_actualizacion TEXT DEFAULT (date('now')),
  actualizado_por TEXT
);

CREATE TABLE IF NOT EXISTS sgi_partes_interesadas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('Interno','Externo')),
  descripcion TEXT,
  necesidades TEXT,
  expectativas TEXT,
  nivel_interes TEXT NOT NULL DEFAULT 'Medio' CHECK (nivel_interes IN ('Alto','Medio','Bajo')),
  nivel_influencia TEXT NOT NULL DEFAULT 'Medio' CHECK (nivel_influencia IN ('Alto','Medio','Bajo')),
  normas_aplicables TEXT DEFAULT '9001,14001,45001',
  requisitos TEXT,
  activo INTEGER NOT NULL DEFAULT 1,
  fecha_registro TEXT DEFAULT (date('now'))
);

CREATE TABLE IF NOT EXISTS sgi_foda (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tipo TEXT NOT NULL CHECK (tipo IN ('F','O','D','A')),
  descripcion TEXT NOT NULL,
  norma_relacionada TEXT DEFAULT 'Todas',
  prioridad TEXT NOT NULL DEFAULT 'Media' CHECK (prioridad IN ('Alta','Media','Baja')),
  activo INTEGER NOT NULL DEFAULT 1,
  fecha_registro TEXT DEFAULT (date('now'))
);

CREATE INDEX IF NOT EXISTS idx_sgi_pi_tipo ON sgi_partes_interesadas(tipo);
CREATE INDEX IF NOT EXISTS idx_sgi_foda_tipo ON sgi_foda(tipo);

-- Fase 2: Matriz de Requisitos Legales (Cláusula 6.1 — común a las 3 normas)
CREATE TABLE IF NOT EXISTS sgi_requisitos_legales (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo TEXT NOT NULL,
  nombre TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('Ley','Decreto Supremo','Resolución Exenta','Protocolo MINSAL','Norma Técnica','Ordenanza','Código')),
  organismo TEXT NOT NULL,
  descripcion TEXT,
  requisito_aplicable TEXT,
  norma_sgi TEXT NOT NULL DEFAULT '45001',
  area TEXT NOT NULL DEFAULT 'SST',
  estado TEXT NOT NULL DEFAULT 'En revisión' CHECK (estado IN ('Cumple','Parcial','No Cumple','En revisión')),
  responsable TEXT,
  evidencia TEXT,
  frecuencia_revision TEXT DEFAULT 'Anual' CHECK (frecuencia_revision IN ('Continua','Mensual','Trimestral','Semestral','Anual')),
  fecha_verificacion TEXT,
  proxima_verificacion TEXT,
  observaciones TEXT,
  activo INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT (date('now'))
);

CREATE INDEX IF NOT EXISTS idx_sgi_rl_norma ON sgi_requisitos_legales(norma_sgi);
CREATE INDEX IF NOT EXISTS idx_sgi_rl_estado ON sgi_requisitos_legales(estado);

-- Fase 3: Gestión Ambiental ISO 14001
-- Cláusula 6.1.2 — Aspectos e Impactos Ambientales
CREATE TABLE IF NOT EXISTS sgi_aspectos_impactos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  proceso TEXT NOT NULL,
  aspecto TEXT NOT NULL,
  impacto TEXT NOT NULL,
  tipo_aspecto TEXT NOT NULL DEFAULT 'Directo' CHECK (tipo_aspecto IN ('Directo','Indirecto')),
  condicion TEXT NOT NULL DEFAULT 'Normal' CHECK (condicion IN ('Normal','Anormal','Emergencia')),
  factor_ambiental TEXT NOT NULL CHECK (factor_ambiental IN ('Agua','Aire','Suelo','Energía','Residuos','Biodiversidad','Comunidad')),
  magnitud INTEGER NOT NULL DEFAULT 1 CHECK (magnitud BETWEEN 1 AND 5),
  frecuencia INTEGER NOT NULL DEFAULT 1 CHECK (frecuencia BETWEEN 1 AND 5),
  significancia INTEGER GENERATED ALWAYS AS (magnitud * frecuencia) STORED,
  significativo INTEGER GENERATED ALWAYS AS (CASE WHEN magnitud * frecuencia >= 9 THEN 1 ELSE 0 END) STORED,
  control_operacional TEXT,
  objetivo_asociado TEXT,
  responsable TEXT,
  activo INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT (date('now'))
);

-- Cláusula 8.1 — Gestión de Residuos (registros mensuales)
CREATE TABLE IF NOT EXISTS sgi_residuos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mes TEXT NOT NULL,
  tipo_residuo TEXT NOT NULL CHECK (tipo_residuo IN ('Domiciliario','Reciclable','Orgánico','Peligroso','RAEE','Escombros')),
  descripcion TEXT,
  cantidad_kg REAL NOT NULL DEFAULT 0,
  gestor_autorizado TEXT,
  disposicion_final TEXT,
  numero_manifiesto TEXT,
  observaciones TEXT,
  created_at TEXT DEFAULT (date('now'))
);

-- Cláusula 8.1 — Consumo de Recursos (registros mensuales)
CREATE TABLE IF NOT EXISTS sgi_consumos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  mes TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('Agua','Electricidad','Gas Natural','Combustible Diésel')),
  valor REAL NOT NULL DEFAULT 0,
  unidad TEXT NOT NULL,
  meta REAL,
  costo REAL,
  observaciones TEXT,
  created_at TEXT DEFAULT (date('now')),
  UNIQUE(mes, tipo)
);

-- Fase 4: Gestión de Calidad ISO 9001
-- Mapa de Procesos (Cláusula 4.4)
CREATE TABLE IF NOT EXISTS sgi_procesos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('Estratégico','Operativo','Apoyo')),
  descripcion TEXT,
  objetivo TEXT,
  entradas TEXT,
  salidas TEXT,
  indicador TEXT,
  responsable TEXT,
  activo INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT (date('now'))
);

-- KPI — Definición (Cláusula 9.1)
CREATE TABLE IF NOT EXISTS sgi_kpi (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  descripcion TEXT,
  formula TEXT,
  unidad TEXT NOT NULL,
  meta REAL NOT NULL,
  tipo_meta TEXT NOT NULL DEFAULT 'mayor_igual' CHECK (tipo_meta IN ('mayor_igual','menor_igual','igual')),
  frecuencia TEXT NOT NULL DEFAULT 'Mensual' CHECK (frecuencia IN ('Mensual','Trimestral','Semestral','Anual')),
  proceso TEXT,
  norma_sgi TEXT NOT NULL DEFAULT '9001',
  responsable TEXT,
  activo INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT (date('now'))
);

-- KPI — Registros de medición
CREATE TABLE IF NOT EXISTS sgi_kpi_registros (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kpi_id INTEGER NOT NULL REFERENCES sgi_kpi(id) ON DELETE CASCADE,
  periodo TEXT NOT NULL,
  valor REAL NOT NULL,
  observaciones TEXT,
  created_at TEXT DEFAULT (date('now')),
  UNIQUE(kpi_id, periodo)
);

-- No Conformidades y Acciones Correctivas (Cláusula 10.2 — común a las 3 normas)
CREATE TABLE IF NOT EXISTS sgi_no_conformidades (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo TEXT NOT NULL UNIQUE,
  fecha_deteccion TEXT NOT NULL,
  origen TEXT NOT NULL CHECK (origen IN ('Auditoría interna','Reclamo cliente','Inspección SST','Fiscalización','Auto-detección','Accidente/Incidente','CPHS')),
  norma_sgi TEXT NOT NULL DEFAULT '9001',
  descripcion TEXT NOT NULL,
  accion_inmediata TEXT,
  causa_raiz TEXT,
  accion_correctiva TEXT,
  responsable TEXT,
  fecha_compromiso TEXT,
  fecha_cierre TEXT,
  estado TEXT NOT NULL DEFAULT 'Abierta' CHECK (estado IN ('Abierta','En proceso','Cerrada','Vencida')),
  eficacia TEXT CHECK (eficacia IN ('Eficaz','No eficaz',NULL)),
  observaciones TEXT,
  activo INTEGER NOT NULL DEFAULT 1,
  created_at TEXT DEFAULT (date('now'))
);

-- Satisfacción del Cliente (Cláusula 9.1.2)
CREATE TABLE IF NOT EXISTS sgi_satisfaccion (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  fecha TEXT NOT NULL,
  tipo TEXT NOT NULL CHECK (tipo IN ('Reclamo','Sugerencia','Felicitación','Consulta')),
  origen TEXT NOT NULL CHECK (origen IN ('Libro de reclamos','SERNAC','Presencial','Email','Redes sociales','Teléfono')),
  area TEXT,
  descripcion TEXT NOT NULL,
  accion_tomada TEXT,
  estado TEXT NOT NULL DEFAULT 'Abierto' CHECK (estado IN ('Abierto','En gestión','Cerrado')),
  fecha_respuesta TEXT,
  satisfecho INTEGER,
  created_at TEXT DEFAULT (date('now'))
);

CREATE INDEX IF NOT EXISTS idx_sgi_ai_proceso ON sgi_aspectos_impactos(proceso);
CREATE INDEX IF NOT EXISTS idx_sgi_ai_significativo ON sgi_aspectos_impactos(significativo);
CREATE INDEX IF NOT EXISTS idx_sgi_residuos_mes ON sgi_residuos(mes);
CREATE INDEX IF NOT EXISTS idx_sgi_consumos_mes ON sgi_consumos(mes, tipo);

-- ── FASE 5: ISO 45001 SST ────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS sgi_objetivos_sst (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo             TEXT NOT NULL UNIQUE,
  objetivo           TEXT NOT NULL,
  indicador          TEXT,
  linea_base         REAL,
  meta               REAL NOT NULL,
  unidad             TEXT NOT NULL,
  valor_actual       REAL,
  responsable        TEXT,
  fecha_inicio       TEXT,
  fecha_compromiso   TEXT,
  recursos           TEXT,
  acciones           TEXT,
  estado             TEXT NOT NULL DEFAULT 'En progreso'
                     CHECK (estado IN ('No iniciado','En progreso','Completado','Vencido')),
  activo             INTEGER NOT NULL DEFAULT 1,
  created_at         TEXT DEFAULT (date('now'))
);

CREATE TABLE IF NOT EXISTS sgi_contratistas (
  id             INTEGER PRIMARY KEY AUTOINCREMENT,
  empresa        TEXT NOT NULL,
  rut            TEXT,
  rubro          TEXT,
  contacto       TEXT,
  telefono       TEXT,
  n_trabajadores INTEGER DEFAULT 0,
  doc_contrato TEXT NOT NULL DEFAULT 'Pendiente' CHECK (doc_contrato IN ('Vigente','Vencido','Pendiente')),
  doc_seguro TEXT NOT NULL DEFAULT 'Pendiente' CHECK (doc_seguro IN ('Vigente','Vencido','Pendiente')),
  doc_odi TEXT NOT NULL DEFAULT 'Pendiente' CHECK (doc_odi IN ('Vigente','Vencido','Pendiente')),
  doc_reglamento TEXT NOT NULL DEFAULT 'Pendiente' CHECK (doc_reglamento IN ('Vigente','Vencido','Pendiente')),
  doc_epps TEXT NOT NULL DEFAULT 'Pendiente' CHECK (doc_epps IN ('Vigente','Vencido','Pendiente')),
  doc_induccion TEXT NOT NULL DEFAULT 'Pendiente' CHECK (doc_induccion IN ('Vigente','Vencido','Pendiente')),
  fecha_ingreso  TEXT,
  fecha_termino  TEXT,
  evaluacion     TEXT CHECK (evaluacion IN ('Aprobado','Observado','Rechazado')),
  observaciones  TEXT,
  activo         INTEGER NOT NULL DEFAULT 1,
  created_at     TEXT DEFAULT (date('now'))
);

CREATE INDEX IF NOT EXISTS idx_sgi_obj_estado ON sgi_objetivos_sst(estado);
CREATE INDEX IF NOT EXISTS idx_sgi_cont_empresa ON sgi_contratistas(empresa);

-- ── FASE 6: AUDITORÍAS Y REVISIÓN POR LA DIRECCIÓN ──────────────────────────

CREATE TABLE IF NOT EXISTS sgi_auditorias (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo             TEXT NOT NULL UNIQUE,
  tipo               TEXT NOT NULL DEFAULT 'Interna' CHECK (tipo IN ('Interna','Externa')),
  norma_sgi          TEXT NOT NULL DEFAULT 'Todas',
  alcance            TEXT,
  criterios          TEXT,
  auditor            TEXT,
  area_auditada      TEXT,
  fecha_planificada  TEXT,
  fecha_realizada    TEXT,
  estado             TEXT NOT NULL DEFAULT 'Planificada'
                     CHECK (estado IN ('Planificada','En proceso','Completada','Cancelada')),
  n_nc               INTEGER DEFAULT 0,
  n_observaciones    INTEGER DEFAULT 0,
  n_oportunidades    INTEGER DEFAULT 0,
  conclusion         TEXT,
  activo             INTEGER NOT NULL DEFAULT 1,
  created_at         TEXT DEFAULT (date('now'))
);

CREATE TABLE IF NOT EXISTS sgi_revision_direccion (
  id                          INTEGER PRIMARY KEY AUTOINCREMENT,
  codigo                      TEXT NOT NULL UNIQUE,
  fecha                       TEXT NOT NULL,
  participantes               TEXT,
  entrada_desempeno_kpi       TEXT,
  entrada_nc_capa             TEXT,
  entrada_auditorias          TEXT,
  entrada_partes_interesadas  TEXT,
  entrada_riesgos             TEXT,
  entrada_objetivos           TEXT,
  entrada_recursos            TEXT,
  salida_oportunidades        TEXT,
  salida_cambios              TEXT,
  salida_recursos             TEXT,
  conclusion                  TEXT,
  proxima_revision            TEXT,
  activo                      INTEGER NOT NULL DEFAULT 1,
  created_at                  TEXT DEFAULT (date('now'))
);

CREATE INDEX IF NOT EXISTS idx_sgi_aud_estado ON sgi_auditorias(estado);
CREATE INDEX IF NOT EXISTS idx_sgi_rev_fecha  ON sgi_revision_direccion(fecha);

-- ============================================================
-- PROCEDIMIENTOS DE TRABAJO SEGURO (PTS)
-- Carpetas y procedimientos gestionables desde la UI, con
-- subida de archivo versionada (mismo patrón que sst_carpetas/documentos)
-- ============================================================
CREATE TABLE IF NOT EXISTS procedimientos_carpetas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  numero INTEGER NOT NULL,
  nombre TEXT NOT NULL,
  color TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS procedimientos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  carpeta_id INTEGER NOT NULL,
  nombre TEXT NOT NULL,
  disponible INTEGER NOT NULL DEFAULT 0,
  fecha_version TEXT,
  url_referencia TEXT,
  observaciones TEXT,
  contenido_ia TEXT,
  generado_por_ia INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  FOREIGN KEY (carpeta_id) REFERENCES procedimientos_carpetas(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_procedimientos_carpeta ON procedimientos(carpeta_id);

CREATE TABLE IF NOT EXISTS procedimientos_archivos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  procedimiento_id INTEGER NOT NULL,
  nombre_original TEXT NOT NULL,
  nombre_guardado TEXT NOT NULL,
  url TEXT NOT NULL,
  tamaño_bytes INTEGER NOT NULL,
  tipo_mime TEXT NOT NULL,
  version TEXT,
  fecha_vigencia TEXT,
  observaciones TEXT,
  es_actual INTEGER NOT NULL DEFAULT 1,
  subido_por TEXT NOT NULL DEFAULT 'Daniel',
  created_at TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
  FOREIGN KEY (procedimiento_id) REFERENCES procedimientos(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS idx_procedimientos_archivos_procedimiento ON procedimientos_archivos(procedimiento_id);
