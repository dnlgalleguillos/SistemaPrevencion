-- ============================================================
-- Datos iniciales: RIOHS y Sistema Documental SST
-- Módulo 5 — Empresa Retail Calama
-- ============================================================

-- 8 ítems del RIOHS (todos comienzan en 'pendiente')
INSERT INTO riohs_items (numero, titulo, estado) VALUES
(1, 'Turnos y Jornadas', 'pendiente'),
(2, 'Registro de Cargos', 'pendiente'),
(3, 'Protocolos MINSAL', 'pendiente'),
(4, 'Información de Riesgos Laborales', 'pendiente'),
(5, 'Listado de Riesgos + Formulario de Recepción', 'pendiente'),
(6, 'Protocolo Ley Karin', 'pendiente'),
(7, 'Procedimiento de Investigación Ley Karin', 'pendiente'),
(8, 'Política de Alcohol y Drogas', 'pendiente');

-- 9 carpetas SST
INSERT INTO sst_carpetas (numero, nombre, color) VALUES
(1, 'Identificación y Evaluación de Riesgos', '#3b82f6'),
(2, 'Procedimientos de Trabajo Seguro (PTS)', '#8b5cf6'),
(3, 'Salud Ocupacional y Ergonomía', '#0ea5e9'),
(4, 'Operaciones y Logística', '#f59e0b'),
(5, 'Sustancias y Residuos', '#22c55e'),
(6, 'EPP', '#f97316'),
(7, 'Plan de Emergencia', '#ef4444'),
(8, 'Documentos Maestros', '#1e3a8a'),
(9, 'ODI — Obligación de Informar', '#ec4899');

-- Documentos carpeta 1: Identificación y Evaluación de Riesgos
INSERT INTO sst_documentos (carpeta_id, nombre, disponible) VALUES
(1, 'Matriz IPER general de la tienda', 0),
(1, 'Matriz IPER por área/cargo', 0),
(1, 'Registro de inspecciones planeadas', 0),
(1, 'Historial de accidentes e incidentes', 0),
(1, 'Estadísticas de accidentabilidad DS 67', 0);

-- Documentos carpeta 2: Procedimientos de Trabajo Seguro (PTS)
INSERT INTO sst_documentos (carpeta_id, nombre, disponible) VALUES
(2, 'PTS trabajo en altura', 0),
(2, 'PTS trabajo en caliente', 0),
(2, 'PTS bloqueo y etiquetado (LOTO)', 0),
(2, 'PTS manejo de cargas', 0),
(2, 'PTS uso de grúa horquilla', 0),
(2, 'PTS trabajo eléctrico', 0),
(2, 'PTS espacio confinado', 0);

-- Documentos carpeta 3: Salud Ocupacional y Ergonomía
INSERT INTO sst_documentos (carpeta_id, nombre, disponible) VALUES
(3, 'Evaluaciones TMERT por puesto', 0),
(3, 'Resultados CEAL-SM/SUSESO', 0),
(3, 'Evaluaciones MMC por cargo', 0),
(3, 'Fichas de vigilancia de salud', 0),
(3, 'Resultados audiometrías PREXOR', 0),
(3, 'Registro control radiación UV', 0);

-- Documentos carpeta 4: Operaciones y Logística
INSERT INTO sst_documentos (carpeta_id, nombre, disponible) VALUES
(4, 'Procedimiento recepción mercadería', 0),
(4, 'Procedimiento reposición sala venta', 0),
(4, 'Procedimiento apertura y cierre tienda', 0),
(4, 'Instructivo uso transpaleta', 0),
(4, 'Instructivo uso apilador eléctrico', 0);

-- Documentos carpeta 5: Sustancias y Residuos
INSERT INTO sst_documentos (carpeta_id, nombre, disponible) VALUES
(5, 'Inventario de sustancias peligrosas', 0),
(5, 'Hojas de datos de seguridad (HDS/SDS)', 0),
(5, 'Procedimiento manejo residuos', 0),
(5, 'Registros disposición (Ley REP)', 0),
(5, 'Certificados gestores autorizados', 0);

-- Documentos carpeta 6: EPP
INSERT INTO sst_documentos (carpeta_id, nombre, disponible) VALUES
(6, 'Estándar de EPP por cargo', 0),
(6, 'Registros de entrega de EPP', 0),
(6, 'Fichas técnicas de EPP', 0),
(6, 'Procedimiento inspección EPP', 0),
(6, 'Control de stock EPP', 0);

-- Documentos carpeta 7: Plan de Emergencia
INSERT INTO sst_documentos (carpeta_id, nombre, disponible) VALUES
(7, 'Plan de emergencia vigente', 0),
(7, 'Plano de evacuación', 0),
(7, 'Registro de simulacros', 0),
(7, 'Nómina de brigadas', 0),
(7, 'Fichas de equipos de emergencia', 0),
(7, 'Protocolo emergencia: Incendio', 0),
(7, 'Protocolo emergencia: Sismo', 0),
(7, 'Protocolo emergencia: Robo/amenaza', 0),
(7, 'Protocolo emergencia: Accidente grave', 0);

-- Documentos carpeta 8: Documentos Maestros
INSERT INTO sst_documentos (carpeta_id, nombre, disponible) VALUES
(8, 'RIOHS vigente (versión completa)', 0),
(8, 'Política SST firmada por gerencia', 0),
(8, 'Organigrama SST', 0),
(8, 'Actas Comité Paritario (CPHS)', 0),
(8, 'Programa de trabajo preventivo anual', 0),
(8, 'Informes de auditorías internas', 0),
(8, 'Registros de capacitaciones', 0);

-- Documentos carpeta 9: ODI — Obligación de Informar
INSERT INTO sst_documentos (carpeta_id, nombre, disponible) VALUES
(9, 'ODI por cargo: Cajero/a', 0),
(9, 'ODI por cargo: Reponedor/a', 0),
(9, 'ODI por cargo: Vendedor/a', 0),
(9, 'ODI por cargo: Bodeguero/a', 0),
(9, 'ODI por cargo: Supervisor/a', 0),
(9, 'ODI por cargo: Guardia de seguridad', 0),
(9, 'ODI Contratistas (genérica)', 0),
(9, 'Registros de firma por trabajador', 0);
