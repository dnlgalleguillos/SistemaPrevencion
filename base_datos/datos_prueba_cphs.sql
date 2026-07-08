-- ============================================================
-- Datos de prueba: CPHS — Comité Paritario de H&S
-- Empresa Retail Calama · Ley 16.744 · DS N°54
-- ============================================================

-- ============================================================
-- INTEGRANTES (12: 6 empresa + 6 trabajadores)
-- Mandato: 01/03/2025 → 01/03/2027
-- ============================================================

-- Representantes Empresa (titulares)
INSERT INTO cphs_integrantes (nombre, rut, cargo_empresa, rol_cphs, tipo, es_titular, fecha_inicio, fecha_termino) VALUES
('Carlos Mendoza Rivas',   '12.345.678-9', 'Gerente de Tienda',           'presidente', 'empresa',    1, '2025-03-01', '2027-03-01'),
('Roberto Álvarez Campos', '13.456.789-0', 'Jefe de Operaciones',         'titular',    'empresa',    1, '2025-03-01', '2027-03-01'),
('Patricia Soto Herrera',  '14.567.890-1', 'Supervisora de Seguridad',    'titular',    'empresa',    1, '2025-03-01', '2027-03-01');

-- Representantes Empresa (suplentes)
INSERT INTO cphs_integrantes (nombre, rut, cargo_empresa, rol_cphs, tipo, es_titular, fecha_inicio, fecha_termino) VALUES
('Marcos Fuentes Díaz',    '15.678.901-2', 'Jefe de Bodega',              'suplente',   'empresa',    0, '2025-03-01', '2027-03-01'),
('Claudia Ramírez Torres', '16.789.012-3', 'Supervisora de Cajas',        'suplente',   'empresa',    0, '2025-03-01', '2027-03-01'),
('Jorge Vásquez Morales',  '17.890.123-4', 'Jefe de Ventas',              'suplente',   'empresa',    0, '2025-03-01', '2027-03-01');

-- Representantes Trabajadores (titulares)
INSERT INTO cphs_integrantes (nombre, rut, cargo_empresa, rol_cphs, tipo, es_titular, fecha_inicio, fecha_termino) VALUES
('María González López',   '18.901.234-5', 'Cajera',                      'secretario', 'trabajador', 1, '2025-03-01', '2027-03-01'),
('Luis Martínez Silva',    '19.012.345-6', 'Reponedor',                   'titular',    'trabajador', 1, '2025-03-01', '2027-03-01'),
('Andrea Castro Rojas',    '20.123.456-7', 'Vendedora',                   'titular',    'trabajador', 1, '2025-03-01', '2027-03-01');

-- Representantes Trabajadores (suplentes)
INSERT INTO cphs_integrantes (nombre, rut, cargo_empresa, rol_cphs, tipo, es_titular, fecha_inicio, fecha_termino) VALUES
('Felipe Herrera Muñoz',   '21.234.567-8', 'Bodeguero',                   'suplente',   'trabajador', 0, '2025-03-01', '2027-03-01'),
('Catalina Núñez Pizarro', '22.345.678-9', 'Cajera',                      'suplente',   'trabajador', 0, '2025-03-01', '2027-03-01'),
('Ricardo Toro Espinoza',  '23.456.789-0', 'Vendedor',                    'suplente',   'trabajador', 0, '2025-03-01', '2027-03-01');

-- ============================================================
-- ACTAS (6 actas Enero–Junio 2026)
-- ============================================================

INSERT INTO cphs_actas (numero_acta, tipo, fecha_reunion, hora_inicio, hora_termino, lugar, quorum, total_integrantes, quorum_valido, observaciones, fecha_proxima_reunion, estado) VALUES
(1, 'ordinaria', '2026-01-14', '09:00', '10:30', 'Sala de reuniones, Empresa Retail Calama', 6, 6, 1,
 'Primera reunión del año. Se eligieron los cargos de Presidente y Secretario del CPHS para el período 2025-2027. Sesión de inducción para integrantes nuevos.',
 '2026-02-11', 'completa'),

(2, 'ordinaria', '2026-02-11', '09:00', '10:15', 'Sala de reuniones, Empresa Retail Calama', 5, 6, 1,
 'Se revisó el programa anual de actividades preventivas. El integrante Roberto Álvarez no pudo asistir por compromisos de área; asistió el suplente Marcos Fuentes.',
 '2026-03-11', 'completa'),

(3, 'ordinaria', '2026-03-11', '09:00', '10:45', 'Sala de reuniones, Empresa Retail Calama', 6, 6, 1,
 'Se analizaron las estadísticas de accidentabilidad del primer trimestre. Se revisó el cumplimiento del programa PREXOR y TMERT-EESS.',
 '2026-04-08', 'completa'),

(4, 'ordinaria', '2026-04-08', '09:00', '10:30', 'Sala de reuniones, Empresa Retail Calama', 5, 6, 1,
 'Se revisaron los resultados del simulacro de evacuación realizado el 25/03. Se inspeccionó la bodega y el andén de carga. La integrante Andrea Castro asistió en reemplazo de un suplente.',
 '2026-05-13', 'completa'),

(5, 'ordinaria', '2026-05-13', '09:00', '10:30', 'Sala de reuniones, Empresa Retail Calama', 6, 6, 1,
 'Se revisaron los protocolos MINSAL vigentes (TMERT, PREXOR, CEAL-SM). Se abordó la implementación de la Ley Karin 21.643 en la tienda.',
 '2026-06-10', 'completa'),

(6, 'ordinaria', '2026-06-10', '09:00', '11:00', 'Sala de reuniones, Empresa Retail Calama', 6, 6, 1,
 'Análisis estadístico del segundo trimestre. Se revisó el avance de los acuerdos del semestre. Balance de cumplimiento del programa anual al 50% del año.',
 '2026-07-08', 'completa');

-- ============================================================
-- ASISTENCIA — Acta 1 (todos presentes: 1,2,3,7,8,9)
-- ============================================================
INSERT INTO cphs_asistencia (acta_id, integrante_id, asistio) VALUES
(1,1,1),(1,2,1),(1,3,1),(1,4,0),(1,5,0),(1,6,0),
(1,7,1),(1,8,1),(1,9,1),(1,10,0),(1,11,0),(1,12,0);

-- Acta 2 (Marcos suplente reemplaza a Roberto; 5 presentes)
INSERT INTO cphs_asistencia (acta_id, integrante_id, asistio) VALUES
(2,1,1),(2,2,0),(2,3,1),(2,4,1),(2,5,0),(2,6,0),
(2,7,1),(2,8,1),(2,9,1),(2,10,0),(2,11,0),(2,12,0);

-- Acta 3 (todos titulares)
INSERT INTO cphs_asistencia (acta_id, integrante_id, asistio) VALUES
(3,1,1),(3,2,1),(3,3,1),(3,4,0),(3,5,0),(3,6,0),
(3,7,1),(3,8,1),(3,9,1),(3,10,0),(3,11,0),(3,12,0);

-- Acta 4 (5 presentes; Andrea + suplente empresa)
INSERT INTO cphs_asistencia (acta_id, integrante_id, asistio) VALUES
(4,1,1),(4,2,1),(4,3,0),(4,4,1),(4,5,0),(4,6,0),
(4,7,1),(4,8,0),(4,9,1),(4,10,0),(4,11,0),(4,12,0);

-- Acta 5 (todos titulares)
INSERT INTO cphs_asistencia (acta_id, integrante_id, asistio) VALUES
(5,1,1),(5,2,1),(5,3,1),(5,4,0),(5,5,0),(5,6,0),
(5,7,1),(5,8,1),(5,9,1),(5,10,0),(5,11,0),(5,12,0);

-- Acta 6 (todos titulares)
INSERT INTO cphs_asistencia (acta_id, integrante_id, asistio) VALUES
(6,1,1),(6,2,1),(6,3,1),(6,4,0),(6,5,0),(6,6,0),
(6,7,1),(6,8,1),(6,9,1),(6,10,0),(6,11,0),(6,12,0);

-- ============================================================
-- TEMAS — Acta 1
-- ============================================================
INSERT INTO cphs_temas (acta_id, numero_tema, descripcion, responsable, observaciones) VALUES
(1, 1, 'Elección de cargos del CPHS para el período 2025-2027: Presidente y Secretario', 'CPHS en pleno', 'Se eligió por aclamación a Carlos Mendoza como Presidente y María González como Secretaria.'),
(1, 2, 'Revisión y aprobación del Reglamento Interno del CPHS', 'Carlos Mendoza', 'Se aprobó el reglamento con 2 modificaciones menores en los artículos 5 y 12.'),
(1, 3, 'Presentación del programa anual de seguridad 2026', 'Patricia Soto', 'Se presentó el plan de actividades preventivas con 12 reuniones ordinarias planificadas.'),
(1, 4, 'Revisión de accidentes del período diciembre 2025', 'Roberto Álvarez', 'Se registraron 2 accidentes en diciembre: 1 corte en bodega y 1 caída en sala de ventas. Ambos leves.'),
(1, 5, 'Acuerdos de la sesión anterior y compromisos para el período', 'Carlos Mendoza', 'Sin acuerdos previos — primera sesión del año.');

-- Temas Acta 2
INSERT INTO cphs_temas (acta_id, numero_tema, descripcion, responsable, observaciones) VALUES
(2, 1, 'Revisión estadísticas de accidentabilidad enero 2026', 'Roberto Álvarez', 'Enero: 1 accidente con 2 días perdidos. Causa: manejo manual de cargas en bodega.'),
(2, 2, 'Informe de inspección de la sala de ventas (15/01/2026)', 'Patricia Soto', 'Se encontraron 3 hallazgos: 2 menores (cables expuestos, señalética faltante) y 1 importante (extintores vencidos). Se levantaron acuerdos correctivos.'),
(2, 3, 'Revisión avance implementación programa TMERT-EESS', 'María González', 'Se han evaluado 8 de 15 puestos. Pendiente el puesto de reposición y andén de carga.'),
(2, 4, 'Revisión del programa anual 2026 — ajustes y confirmación de fechas', 'Carlos Mendoza', 'Se confirmaron las fechas de las 12 reuniones ordinarias. Se programó simulacro de evacuación para marzo.'),
(2, 5, 'Propuestas de mejora del área de cajas (ergonomía)', 'María González', 'Los cajeros reportan dolor lumbar. Se solicita evaluación ergonómica de los puestos y tapetes anti-fatiga.');

-- Temas Acta 3
INSERT INTO cphs_temas (acta_id, numero_tema, descripcion, responsable, observaciones) VALUES
(3, 1, 'Análisis estadísticas Q1 2026: enero-marzo', 'Roberto Álvarez', 'Q1: 3 accidentes totales, 5 días perdidos. Tasa mensual de accidentabilidad: 0.65. Meta anual: <1.0. Tendencia positiva vs 2025.'),
(3, 2, 'Resultado del simulacro de evacuación (25/03/2026)', 'Patricia Soto', 'Tiempo de evacuación: 4 min 32 seg. Meta: <5 min. Resultado satisfactorio. 2 observaciones: salida de emergencia bodega obstruida y punto de encuentro mal señalizado.'),
(3, 3, 'Avance implementación Ley Karin 21.643', 'Carlos Mendoza', 'Se ha capacitado al 60% del personal. Pendiente el canal de denuncia digital y el protocolo de investigación interno.'),
(3, 4, 'Revisión EPP: inventario y estado de uso', 'Marcos Fuentes', 'Stock de EPP crítico para andén: cascos y guantes en buen estado. Bloqueador solar FPS 50+ agotado — requiere reposición urgente.'),
(3, 5, 'Presentación resultado evaluación CEAL-SM 2026', 'María González', 'Resultado: 58% del personal en riesgo psicosocial moderado. Área más crítica: cajas (turno tarde). Se acuerda plan de intervención.');

-- Temas Acta 4
INSERT INTO cphs_temas (acta_id, numero_tema, descripcion, responsable, observaciones) VALUES
(4, 1, 'Revisión accidentabilidad abril 2026', 'Roberto Álvarez', 'Abril: 0 accidentes. Primera vez en el año sin accidentes. Se felicita al equipo.'),
(4, 2, 'Inspección bodega y andén de carga (02/04/2026)', 'Marcos Fuentes', 'Se detectaron: estanterías con sobrecarga en sector B (acuerdo inmediato), falta de señalética peatonal en andén, y demarcación de zonas de tránsito incompleta.'),
(4, 3, 'Seguimiento plan de intervención psicosocial CEAL-SM', 'María González', 'Se inició el plan de pausas activas en el área de cajas. 3 de 5 acciones implementadas en el plazo acordado.'),
(4, 4, 'Resultado inspección de extintores y equipos contra incendio', 'Patricia Soto', '100% de extintores revisados y cargados. Mangueras en buen estado. 2 detectores de humo sin funcionar en bodega — requieren reposición.');

-- Temas Acta 5
INSERT INTO cphs_temas (acta_id, numero_tema, descripcion, responsable, observaciones) VALUES
(5, 1, 'Accidentabilidad mayo 2026', 'Roberto Álvarez', 'Mayo: 1 accidente leve (esguince de tobillo en sala de ventas, piso mojado). 1 día perdido. Se reforzará señalética de piso mojado.'),
(5, 2, 'Avance protocolo TMERT-EESS — evaluación de puestos pendientes', 'Patricia Soto', 'Se han evaluado 14 de 15 puestos. El puesto de reposición en altura pendiente para junio. 3 puestos con medidas correctivas implementadas.'),
(5, 3, 'Revisión protocolos MINSAL vigentes (PREXOR, CEAL-SM, VDT)', 'María González', 'Se revisó el cumplimiento de los 5 protocolos vigentes. Estado: PREXOR al día, CEAL-SM en ejecución, TMERT en proceso.'),
(5, 4, 'Implementación Ley Karin 21.643: canal de denuncia activo', 'Carlos Mendoza', 'El canal de denuncia digital fue activado el 01/05. Se capacitó al 100% de jefaturas. Se entregaron cartillas informativas a todos los trabajadores.'),
(5, 5, 'Revisión dotación de bloqueador solar — Alerta UV Calama', 'Marcos Fuentes', 'Se reabastecieron 24 unidades de bloqueador solar FPS 50+. Se instaló dispensador automático en andén de carga. Cumplimiento Ley 20.096.');

-- Temas Acta 6
INSERT INTO cphs_temas (acta_id, numero_tema, descripcion, responsable, observaciones) VALUES
(6, 1, 'Análisis estadísticas Q2 2026 y semestre', 'Roberto Álvarez', 'Semestre: 5 accidentes totales, 8 días perdidos. Tasa semestral de accidentabilidad: 0.54 (meta anual <1.0). Mejora del 23% vs mismo período 2025.'),
(6, 2, 'Balance cumplimiento programa anual al 50% del año', 'Carlos Mendoza', '6 de 12 reuniones realizadas (100%). 5 de 8 actividades programadas ejecutadas (62.5%). En riesgo: evaluación TMERT puesto reposición.'),
(6, 3, 'Revisión acuerdos primer semestre — estado de implementación', 'Patricia Soto', '21 acuerdos totales: 11 implementados (52%), 7 en proceso (33%), 3 pendientes (14%). Sin acuerdos vencidos.'),
(6, 4, 'Planificación segundo semestre: actividades julio-diciembre', 'Carlos Mendoza', 'Se priorizaron: capacitación en manejo de cargas (julio), mes de la seguridad (septiembre), revisión programa 2027 (noviembre).'),
(6, 5, 'Propuesta de reconocimiento a áreas sin accidentes', 'María González', 'Se propone implementar un sistema de reconocimiento mensual para las áreas que mantengan cero accidentes. Aprobado por unanimidad.');

-- ============================================================
-- ACUERDOS
-- ============================================================

-- Acta 1 (3 acuerdos)
INSERT INTO cphs_acuerdos (acta_id, numero_acuerdo, descripcion, responsable, plazo, prioridad, estado, porcentaje_avance, descripcion_avance) VALUES
(1, 1, 'Publicar la conformación del CPHS 2025-2027 en el diario mural de la tienda y comunicar a todos los trabajadores vía correo electrónico', 'Carlos Mendoza', '2026-01-21', 'alta', 'implementado', 100, 'Comunicado publicado el 19/01/2026 en todos los murales y enviado por email el 20/01.'),
(1, 2, 'Elaborar y aprobar el Reglamento Interno del CPHS actualizado según DS N°44', 'Patricia Soto', '2026-02-28', 'alta', 'implementado', 100, 'Reglamento aprobado en Acta N°2 y firmado por todos los integrantes el 11/02/2026.'),
(1, 3, 'Programar y confirmar todas las fechas de reuniones ordinarias 2026 con sala reservada', 'María González', '2026-01-31', 'media', 'implementado', 100, 'Sala reservada para los 12 meses. Calendario enviado a todos los integrantes.');

-- Acta 2 (4 acuerdos)
INSERT INTO cphs_acuerdos (acta_id, numero_acuerdo, descripcion, responsable, plazo, prioridad, estado, porcentaje_avance, descripcion_avance) VALUES
(2, 1, 'Reponer y recargar todos los extintores del piso de ventas y bodegas — vencimiento detectado en inspección', 'Roberto Álvarez', '2026-02-18', 'alta', 'implementado', 100, 'Empresa EXTIN-CALAMA reemplazó y cargó 18 extintores el 17/02/2026. Certificado archivado.'),
(2, 2, 'Reparar y cubrir cables eléctricos expuestos en pasillos de sala de ventas', 'Marcos Fuentes', '2026-02-25', 'media', 'implementado', 100, 'Mantención resolvió el problema el 22/02. Se instalaron canaletas protectoras en 4 sectores.'),
(2, 3, 'Instalar señalética de seguridad faltante (salida de emergencia, rutas de evacuación, zona de peligro bodega)', 'Patricia Soto', '2026-03-15', 'media', 'implementado', 100, 'Señalética instalada el 10/03. 24 carteles nuevos distribuidos en todas las áreas según plano de evacuación.'),
(2, 4, 'Completar evaluación ergonómica TMERT-EESS en todos los puestos de trabajo', 'Patricia Soto', '2026-04-30', 'alta', 'implementado', 100, 'Evaluación completada el 28/04/2026. 15/15 puestos evaluados. Informe entregado a RRHH y gerencia.');

-- Acta 3 (3 acuerdos)
INSERT INTO cphs_acuerdos (acta_id, numero_acuerdo, descripcion, responsable, plazo, prioridad, estado, porcentaje_avance, descripcion_avance) VALUES
(3, 1, 'Reparar obstrucción de salida de emergencia de bodega detectada en simulacro', 'Marcos Fuentes', '2026-03-18', 'alta', 'implementado', 100, 'Despejado el 15/03. Se eliminó el estante mal ubicado y se instaló barra antipánico.'),
(3, 2, 'Reubicar y señalizar correctamente el punto de encuentro de emergencia', 'Roberto Álvarez', '2026-03-25', 'media', 'implementado', 100, 'Nuevo punto de encuentro señalizado con banner reflectante. Comunicado a todos los trabajadores.'),
(3, 3, 'Implementar plan de intervención psicosocial en área de cajas (CEAL-SM)', 'María González', '2026-05-31', 'alta', 'en_proceso', 70, 'Pausas activas implementadas, talleres de manejo del estrés en curso. Pendiente: evaluación final de efectividad.');

-- Acta 4 (4 acuerdos)
INSERT INTO cphs_acuerdos (acta_id, numero_acuerdo, descripcion, responsable, plazo, prioridad, estado, porcentaje_avance, descripcion_avance) VALUES
(4, 1, 'Reorganizar y reducir carga de estanterías en sector B de bodega — riesgo colapso detectado', 'Marcos Fuentes', '2026-04-15', 'alta', 'implementado', 100, 'Redistribución completada el 12/04. Peso reducido al 70% de la capacidad nominal.'),
(4, 2, 'Demarcar y señalizar vías peatonales en andén de carga (separar circulación peatones/equipos)', 'Roberto Álvarez', '2026-05-15', 'alta', 'implementado', 100, 'Demarcación pintada el 08/05. Líneas amarillas peatonales y zona de tránsito de transpaleta diferenciadas.'),
(4, 3, 'Reemplazar detectores de humo defectuosos en bodega (2 unidades)', 'Marcos Fuentes', '2026-04-22', 'alta', 'implementado', 100, 'Detectores reemplazados el 20/04 por empresa especialista. Prueba de funcionamiento exitosa.'),
(4, 4, 'Reforzar capacitación en orden y aseo a todo el personal de sala de ventas', 'Patricia Soto', '2026-05-31', 'media', 'en_proceso', 60, 'Capacitación a 3 de 5 turnos completada. Pendiente turno noche y turno fin de semana.');

-- Acta 5 (3 acuerdos)
INSERT INTO cphs_acuerdos (acta_id, numero_acuerdo, descripcion, responsable, plazo, prioridad, estado, porcentaje_avance, descripcion_avance) VALUES
(5, 1, 'Instalar señalética de "piso mojado" adicional y dotación permanente en cajas y sala de ventas', 'Roberto Álvarez', '2026-05-20', 'media', 'implementado', 100, 'Compradas 10 señales y distribuidas a cada caja el 18/05. Procedimiento de reporte inmediato reforzado.'),
(5, 2, 'Completar evaluación TMERT puesto reponedor en altura — único pendiente', 'Patricia Soto', '2026-06-30', 'alta', 'en_proceso', 80, 'Medición realizada el 10/06. Informe de evaluación pendiente de redacción final.'),
(5, 3, 'Distribuir bloqueador solar FPS 50+ y capacitar en uso correcto a personal de andén exterior', 'Marcos Fuentes', '2026-06-15', 'alta', 'implementado', 100, 'Dispensador instalado y capacitación realizada el 02/06. 24 personas capacitadas.');

-- Acta 6 (4 acuerdos)
INSERT INTO cphs_acuerdos (acta_id, numero_acuerdo, descripcion, responsable, plazo, prioridad, estado, porcentaje_avance, descripcion_avance) VALUES
(6, 1, 'Implementar sistema de reconocimiento mensual "Área Segura" para áreas sin accidentes', 'Carlos Mendoza', '2026-07-15', 'media', 'pendiente', 0, NULL),
(6, 2, 'Finalizar informe TMERT-EESS puesto reponedor y presentar a ACHS para validación', 'Patricia Soto', '2026-07-15', 'alta', 'en_proceso', 80, 'Informe en redacción. Datos de medición ya obtenidos.'),
(6, 3, 'Organizar capacitación en manejo manual de cargas para todo el personal de bodega (julio)', 'Roberto Álvarez', '2026-07-31', 'alta', 'pendiente', 0, NULL),
(6, 4, 'Elaborar programa anual CPHS 2027 y presentarlo en reunión de noviembre', 'Carlos Mendoza', '2026-11-11', 'media', 'pendiente', 0, NULL);

-- ============================================================
-- PROGRAMA ANUAL 2026
-- ============================================================
INSERT INTO cphs_programa (mes, año, tipo_actividad, descripcion, responsable, realizado) VALUES
(1,  2026, 'Reunión ordinaria',       'Reunión ordinaria N°1 — Elección de cargos internos del CPHS y aprobación del reglamento', 'CPHS', 1),
(1,  2026, 'Actividad especial',       'Comunicación a trabajadores de la conformación del CPHS 2025-2027', 'Carlos Mendoza', 1),
(2,  2026, 'Reunión ordinaria',       'Reunión ordinaria N°2 — Revisión del programa preventivo anual y plan de capacitaciones', 'CPHS', 1),
(2,  2026, 'Inspección',              'Inspección de sala de ventas y pasillos', 'Patricia Soto', 1),
(3,  2026, 'Reunión ordinaria',       'Reunión ordinaria N°3 — Análisis estadísticas Q1 y resultado simulacro de evacuación', 'CPHS', 1),
(3,  2026, 'Simulacro',               'Simulacro de evacuación general de la tienda', 'Roberto Álvarez', 1),
(4,  2026, 'Reunión ordinaria',       'Reunión ordinaria N°4 — Inspección bodega, andén de carga y seguimiento acuerdos', 'CPHS', 1),
(4,  2026, 'Inspección',              'Inspección bodega y andén de carga exterior', 'Marcos Fuentes', 1),
(5,  2026, 'Reunión ordinaria',       'Reunión ordinaria N°5 — Revisión protocolos MINSAL y Ley Karin 21.643', 'CPHS', 1),
(5,  2026, 'Capacitación',            'Capacitación Ley Karin 21.643 — jefaturas y supervisores', 'Carlos Mendoza', 1),
(6,  2026, 'Reunión ordinaria',       'Reunión ordinaria N°6 — Análisis estadísticas Q2 y balance semestral', 'CPHS', 1),
(7,  2026, 'Reunión ordinaria',       'Reunión ordinaria N°7 — Seguimiento acuerdos segundo semestre', 'CPHS', 0),
(7,  2026, 'Capacitación',            'Capacitación manejo manual de cargas — personal bodega y andén', 'Roberto Álvarez', 0),
(8,  2026, 'Reunión ordinaria',       'Reunión ordinaria N°8 — Revisión protocolos MINSAL semestral', 'CPHS', 0),
(9,  2026, 'Reunión ordinaria',       'Reunión ordinaria N°9 — Mes de la Seguridad · Actividades preventivas especiales', 'CPHS', 0),
(9,  2026, 'Actividad especial',       'Semana de la Seguridad: stand informativo, charlas y concurso de seguridad', 'Patricia Soto', 0),
(10, 2026, 'Reunión ordinaria',       'Reunión ordinaria N°10 — Análisis estadísticas Q3', 'CPHS', 0),
(10, 2026, 'Inspección',              'Inspección general anual de todas las áreas de la tienda', 'CPHS', 0),
(11, 2026, 'Reunión ordinaria',       'Reunión ordinaria N°11 — Revisión y aprobación del programa CPHS 2027', 'CPHS', 0),
(12, 2026, 'Reunión ordinaria',       'Reunión ordinaria N°12 — Balance anual, cierre de acuerdos y planificación 2027', 'CPHS', 0),
(12, 2026, 'Actividad especial',       'Entrega de reconocimientos anuales a áreas seguras y trabajadores destacados', 'Carlos Mendoza', 0);
