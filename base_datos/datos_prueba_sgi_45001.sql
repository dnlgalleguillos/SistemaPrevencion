-- ============================================================
-- Datos de prueba SGI Fase 5 — ISO 45001 SST
-- Mall Calama · Región de Antofagasta
-- ============================================================

-- ── OBJETIVOS SST (Cláusula 6.2) ────────────────────────────

INSERT INTO sgi_objetivos_sst (codigo, objetivo, indicador, linea_base, meta, unidad, valor_actual, responsable, fecha_inicio, fecha_compromiso, recursos, acciones, estado) VALUES
('OBJ-SST-2026-01',
 'Cero accidentes con tiempo perdido',
 'N° de accidentes con tiempo perdido en el período',
 3, 0, 'accidentes', 0,
 'Jefe de Seguridad', '2026-01-01', '2026-12-31',
 'Programa de inspecciones, CPHS activo, EPP certificados',
 'Inspecciones semanales, charlas diarias de seguridad, revisión de condiciones inseguras, gestión inmediata de reportes',
 'En progreso'),

('OBJ-SST-2026-02',
 'Cobertura total de inducción SST a trabajadores',
 '% de trabajadores con inducción vigente / total trabajadores',
 72, 100, '%', 88,
 'RRHH / Prevención de Riesgos', '2026-01-01', '2026-09-30',
 'Salón de capacitación, material didáctico, coordinación CPHS',
 'Cronograma mensual de inducciones, registro en plataforma, certificados individuales, re-inducción anual',
 'En progreso'),

('OBJ-SST-2026-03',
 'Reducir actos y condiciones inseguras detectadas en un 50%',
 'N° de condiciones/actos inseguros detectados en inspecciones',
 48, 24, 'hallazgos', 31,
 'Jefe de Seguridad', '2026-01-01', '2026-12-31',
 'Registros de inspección, CPHS, aplicación de reporte en campo',
 'Inspecciones programadas, seguimiento de hallazgos, cierre verificado, indicador mensual en reunión CPHS',
 'En progreso'),

('OBJ-SST-2026-04',
 'Mantener tasa de asistencia a capacitaciones SST ≥ 90%',
 '% de asistencia real / asistencia programada en actividades SST',
 81, 90, '%', 93,
 'Encargada de Capacitaciones', '2026-01-01', '2026-12-31',
 'Plataforma LMS, salas de capacitación, material audiovisual',
 'Planificación anual de capacitaciones, recordatorios, registro de asistencia, análisis mensual de brechas',
 'Completado'),

('OBJ-SST-2026-05',
 '100% de EPP críticos evaluados y certificados',
 '% EPP críticos con evaluación técnica vigente / total EPP críticos',
 60, 100, '%', 85,
 'Jefe de Seguridad', '2026-01-01', '2026-06-30',
 'Presupuesto equipamiento, evaluaciones técnicas ITO, registros',
 'Inventario completo de EPP críticos, solicitud de certificados a proveedores, reposición de vencidos, control de inventario',
 'En progreso'),

('OBJ-SST-2026-06',
 'Implementar programa de vigilancia de la salud para trabajadores expuestos a ruido y UV',
 '% trabajadores expuestos con examen médico preventivo vigente',
 0, 100, '%', 45,
 'Médico Empresa / ACHS', '2026-03-01', '2026-10-31',
 'Convenio ACHS, horas médico empresa, sala de primeros auxilios',
 'Identificación de expuestos, convenio con organismo administrador, programa de exámenes, seguimiento de derivaciones',
 'En progreso'),

('OBJ-SST-2026-07',
 'Cero sanciones de organismos fiscalizadores (DT, SEREMI Salud, Inspección del Trabajo)',
 'N° de sanciones / multas recibidas en el período',
 1, 0, 'sanciones', 0,
 'Gerencia General / Asesor Legal', '2026-01-01', '2026-12-31',
 'Asesoría legal laboral, auditorías internas preventivas',
 'Auditoría de cumplimiento legal trimestral, cierre preventivo de desviaciones, plan de acción ante observaciones previas',
 'En progreso');

-- ── CONTRATISTAS (Cláusula 8.1.4) ───────────────────────────

INSERT INTO sgi_contratistas (empresa, rut, rubro, contacto, telefono, n_trabajadores, doc_contrato, doc_seguro, doc_odi, doc_reglamento, doc_epps, doc_induccion, fecha_ingreso, fecha_termino, evaluacion, observaciones) VALUES

('Seguridad Atacama Ltda.',
 '76.234.891-2', 'Vigilancia y seguridad privada',
 'Carlos Molina Vargas', '+56 55 234 5678', 18,
 'Vigente', 'Vigente', 'Vigente', 'Vigente', 'Vigente', 'Vigente',
 '2025-01-01', '2026-12-31',
 'Aprobado',
 'Empresa con años de servicio en el mall. ODI firmada por todos los guardias. Requiere renovación de seguro en Oct-2026.'),

('CleanPro Calama S.A.',
 '77.891.234-5', 'Aseo y sanitización industrial',
 'Rosa Ticona Mamani', '+56 55 298 7654', 24,
 'Vigente', 'Vigente', 'Vigente', 'Vigente', 'Pendiente', 'Vigente',
 '2024-07-01', '2026-06-30',
 'Observado',
 'Deficiencia en EPP: 3 trabajadores sin EPP específico para productos químicos. doc_epps en revisión. Plazo subsanación: 15 días.'),

('Mantención Integral Norte SpA',
 '76.567.432-1', 'Mantenimiento de instalaciones y equipos',
 'Jorge Fuentes Castillo', '+56 55 267 1234', 8,
 'Vigente', 'Vigente', 'Vigente', 'Vigente', 'Vigente', 'Vigente',
 '2025-03-01', '2027-02-28',
 'Aprobado',
 'Empresa especializada en HVAC, plomería y obra civil menor. Todos los trabajadores cuentan con inducción específica para trabajos en altura.'),

('Eléctrica del Desierto Ltda.',
 '76.112.345-8', 'Instalaciones y mantención eléctrica',
 'Pablo Contreras Soto', '+56 55 245 9087', 5,
 'Vigente', 'Vencido', 'Vigente', 'Vigente', 'Vigente', 'Vigente',
 '2025-06-01', '2026-05-31',
 'Observado',
 'URGENTE: Seguro de responsabilidad civil vencido desde 2026-05-31. Empresa notificada. No puede operar hasta regularización. Contrato en proceso de renovación.'),

('Verde Atacama Jardines',
 '76.445.678-3', 'Jardinería y paisajismo en zonas áridas',
 'Ana Colque Quispe', '+56 55 289 3421', 4,
 'Vigente', 'Vigente', 'Vigente', 'Pendiente', 'Vigente', 'Vigente',
 '2026-01-15', '2026-12-31',
 'Aprobado',
 'Empresa especialista en jardinería adaptada al clima desértico. Reglamento interno enviado para firma; pendiente devolución.'),

('Tecnoclima Norte S.A.',
 '77.234.567-9', 'Climatización y refrigeración industrial',
 'Luis Herrera Flores', '+56 55 278 5566', 6,
 'Vigente', 'Vigente', 'Vigente', 'Vigente', 'Vigente', 'Pendiente',
 '2026-02-01', '2027-01-31',
 'Aprobado',
 'Empresa nueva en el contrato. 2 técnicos requieren completar inducción SGI-SST del mall. Agendado para julio 2026.'),

('Elevadores Calama Ltda.',
 '76.789.012-4', 'Mantenimiento de ascensores y escaleras mecánicas',
 'Ignacio Pizarro Núñez', '+56 55 234 8899', 3,
 'Vigente', 'Vigente', 'Vigente', 'Vigente', 'Vigente', 'Vigente',
 '2024-09-01', '2027-08-31',
 'Aprobado',
 'Contrato de mantención preventiva mensual y correctiva. Personal altamente calificado. Evaluación excelente en última auditoría SST.'),

('Servicios Generales Altiplano SpA',
 '76.333.111-7', 'Servicios de mensajería y soporte general',
 'María Mamani Cruz', '+56 55 256 4433', 7,
 'Vigente', 'Vigente', 'Pendiente', 'Vigente', 'Pendiente', 'Vigente',
 '2026-04-01', '2026-09-30',
 'Observado',
 'Contrato de corto plazo. ODI pendiente para 2 trabajadores incorporados en mayo. EPP no certificados para trabajo en bodega. En proceso de regularización.');
