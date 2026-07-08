-- ============================================================
-- Datos de prueba: Módulo Capacitaciones 2026
-- Empresa Retail Calama
-- ============================================================

-- Participantes (18 trabajadores)
INSERT INTO cap_participantes (nombre, rut, cargo, area, email) VALUES
('Juan Pérez González',      '12345678-9', 'Cajero',              'Cajas',          'juan.perez@falabella.cl'),
('María Soto Ramos',         '14567890-1', 'Vendedora',           'Electro',        'maria.soto@falabella.cl'),
('Carlos Muñoz Vera',        '11234567-8', 'Bodeguero',           'Bodega',         'carlos.munoz@falabella.cl'),
('Ana Flores Castro',        '15678901-2', 'Supervisora de Turno','Operaciones',    'ana.flores@falabella.cl'),
('Roberto Silva Araya',      '10123456-7', 'Vendedor',            'Vestuario',      'roberto.silva@falabella.cl'),
('Patricia López Díaz',      '16789012-3', 'Cajera',              'Cajas',          'patricia.lopez@falabella.cl'),
('Diego Martínez Pino',      '13456789-0', 'Guardia de Seguridad','Seguridad',      'diego.martinez@falabella.cl'),
('Valentina Torres Ríos',    '17890123-4', 'Vendedora',           'Hogar',          'valentina.torres@falabella.cl'),
('Felipe Morales Vega',      '12987654-3', 'Bodeguero',           'Bodega',         'felipe.morales@falabella.cl'),
('Claudia Jiménez Fuentes',  '14876543-2', 'Reponedora',          'Vestuario',      'claudia.jimenez@falabella.cl'),
('Andrés Romero Lagos',      '11765432-1', 'Vendedor',            'Electro',        'andres.romero@falabella.cl'),
('Sofía Navarro Parra',      '15654321-0', 'Cajera',              'Cajas',          'sofia.navarro@falabella.cl'),
('Matías Herrera Contreras', '10543210-9', 'Guardia de Seguridad','Seguridad',      'matias.herrera@falabella.cl'),
('Camila Espinoza Reyes',    '16432109-8', 'Vendedora',           'Calzado',        'camila.espinoza@falabella.cl'),
('Luis Vargas Medina',       '13321098-7', 'Jefe de Turno',       'Operaciones',    'luis.vargas@falabella.cl'),
('Sandra Chávez Núñez',      '17210987-6', 'Administrativa',      'Administración', 'sandra.chavez@falabella.cl'),
('Miguel Rojas Salazar',     '12109876-5', 'Reponedor',           'Hogar',          'miguel.rojas@falabella.cl'),
('Fernanda Castro Moreno',   '14098765-4', 'Vendedora',           'Vestuario',      'fernanda.castro@falabella.cl');

-- Capacitaciones 2026 (6 realizadas + 6 programadas)
INSERT INTO cap_capacitaciones
  (titulo, descripcion, tipo, modalidad, relator, empresa_relator, duracion_horas,
   fecha_programada, hora_inicio, hora_termino, lugar, estado, año, mes, marco_legal) VALUES
-- REALIZADAS
('Inducción en Prevención de Riesgos Laborales',
 'Capacitación obligatoria de inducción para todos los trabajadores. Cubre conceptos básicos de SST, derechos y obligaciones, política de seguridad y procedimientos de emergencia.',
 'induccion','presencial','Daniel Galleguillos Cruz','Empresa Retail Calama',4.0,
 '2026-01-14','09:00','13:00','Sala de Capacitaciones, Empresa Retail Calama','realizada',2026,1,
 'DS N°40 Art. 21 · Ley 16.744'),
('Uso correcto y mantención de EPP',
 'Capacitación práctica sobre selección, uso, mantención y almacenamiento correcto de los equipos de protección personal según puesto de trabajo.',
 'obligatoria','presencial','Rodrigo Tapia Núñez','Mutual de Seguridad CChC',2.0,
 '2026-02-11','10:00','12:00','Sala de Capacitaciones, Empresa Retail Calama','realizada',2026,2,
 'DS N°594 · Ley 16.744'),
('Prevención y combate de incendios',
 'Uso de extintores, tipos de fuego, vías de evacuación, rol de brigada de emergencia y simulacro de evacuación.',
 'obligatoria','presencial','Cuerpo de Bomberos Calama','Municipalidad de Calama',3.0,
 '2026-03-18','09:00','12:00','Instalaciones Empresa Retail Calama (exterior)','realizada',2026,3,
 'DS N°594 · Ord. N°585 SUSESO'),
('Ergonomía y manejo manual de cargas (TMERT)',
 'Identificación y control de factores de riesgo de trastornos musculoesqueléticos. Técnicas correctas de levantamiento, posturas de trabajo y pausas activas.',
 'taller','presencial','Kinesióloga Carmen Olivares','Mutual de Seguridad CChC',4.0,
 '2026-04-15','08:30','12:30','Sala de Capacitaciones, Empresa Retail Calama','realizada',2026,4,
 'Protocolo TMERT-EESS · DS N°63'),
('Primeros auxilios básicos',
 'RCP básica, manejo de heridas, quemaduras, fracturas y actuación ante emergencias médicas. Práctica con maniquíes de RCP.',
 'obligatoria','presencial','Paramédico Iván Castillo','Cruz Roja Chilena - Filial Antofagasta',6.0,
 '2026-05-13','08:00','14:00','Sala de Capacitaciones, Empresa Retail Calama','realizada',2026,5,
 'DS N°40 · Ley 16.744'),
('Riesgo eléctrico y trabajo seguro',
 'Peligros de la electricidad, normas de seguridad en instalaciones eléctricas, uso correcto de enchufes y extensiones, prevención de incendios eléctricos.',
 'especifica','presencial','Técnico Eléctrico Pedro Rojo','CONAFE S.A.',3.0,
 '2026-06-10','10:00','13:00','Sala de Capacitaciones, Empresa Retail Calama','realizada',2026,6,
 'DS N°594 · NSEG 5 En · NSEG 6 En'),
-- PROGRAMADAS
('Protocolo violencia y acoso laboral - Ley 21.643',
 'Ley Karin: definiciones, tipos de conductas prohibidas, procedimientos de denuncia y canales de atención disponibles.',
 'obligatoria','presencial','Abogada Laboral','Estudio Jurídico SST',2.5,
 '2026-07-15','10:00','12:30','Sala de Reuniones, Empresa Retail Calama','programada',2026,7,
 'Ley 21.643 (Ley Karin) · Ley 20.607'),
('Manejo seguro de carga y mercadería',
 'Procedimientos para recepción, traslado y almacenamiento seguro de mercadería. Uso de traspaletas y equipo auxiliar.',
 'especifica','presencial','Daniel Galleguillos Cruz','Empresa Retail Calama',3.0,
 '2026-08-12','09:00','12:00','Bodega Empresa Retail Calama','programada',2026,8,
 'DS N°63 · DS N°594'),
('Taller de liderazgo en prevención de riesgos',
 'Desarrollo de competencias de liderazgo en SST para supervisores y jefes de turno. Técnicas de observación de conductas seguras.',
 'taller','presencial','Daniel Galleguillos Cruz','Empresa Retail Calama',8.0,
 '2026-09-16','09:00','18:00','Sala de Capacitaciones, Empresa Retail Calama','programada',2026,9,
 'DS N°40 · Ley 16.744'),
('Plan de emergencias y evacuación',
 'Actualización del plan de emergencias: roles, responsabilidades, vías de evacuación, punto de encuentro y procedimiento de rescate.',
 'simulacro','presencial','Daniel Galleguillos Cruz','Empresa Retail Calama',2.0,
 '2026-10-14','10:00','12:00','Instalaciones Empresa Retail Calama','programada',2026,10,
 'DS N°594 · Ord. N°585 SUSESO'),
('Seguridad vial y accidentes de trayecto',
 'Estadísticas de accidentes de trayecto en retail, conducción defensiva, uso del cinturón, límites de velocidad y responsabilidad civil.',
 'charla','presencial','Inspector de Tránsito Municipal','Municipalidad de Calama',1.5,
 '2026-11-11','11:00','12:30','Sala de Capacitaciones, Empresa Retail Calama','programada',2026,11,
 'Ley 20.770 · DS N°44 Tránsito'),
('Cierre anual y revisión plan SST 2027',
 'Revisión de indicadores del año, accidentes e incidentes, cumplimiento del plan anual y presentación del plan de capacitación 2027.',
 'charla','presencial','Daniel Galleguillos Cruz','Empresa Retail Calama',2.0,
 '2026-12-09','09:00','11:00','Sala de Capacitaciones, Empresa Retail Calama','programada',2026,12,
 'DS N°40 · Ley 16.744');

-- ============================================================
-- Asistencia: capacitaciones realizadas (ids 1-6)
-- ============================================================

-- Cap 1 (Inducción): 15 presentes, 3 ausentes (16,17,18)
INSERT INTO cap_asistencia (capacitacion_id, participante_id, asistio) VALUES
(1,1,1),(1,2,1),(1,3,1),(1,4,1),(1,5,1),(1,6,1),(1,7,1),(1,8,1),(1,9,1),
(1,10,1),(1,11,1),(1,12,1),(1,13,1),(1,14,1),(1,15,1),(1,16,0),(1,17,0),(1,18,0);

-- Cap 2 (EPP): 16 presentes, 2 ausentes (17,18)
INSERT INTO cap_asistencia (capacitacion_id, participante_id, asistio) VALUES
(2,1,1),(2,2,1),(2,3,1),(2,4,1),(2,5,1),(2,6,1),(2,7,1),(2,8,1),(2,9,1),
(2,10,1),(2,11,1),(2,12,1),(2,13,1),(2,14,1),(2,15,1),(2,16,1),(2,17,0),(2,18,0);

-- Cap 3 (Incendios): 17 presentes, 1 ausente (18)
INSERT INTO cap_asistencia (capacitacion_id, participante_id, asistio) VALUES
(3,1,1),(3,2,1),(3,3,1),(3,4,1),(3,5,1),(3,6,1),(3,7,1),(3,8,1),(3,9,1),
(3,10,1),(3,11,1),(3,12,1),(3,13,1),(3,14,1),(3,15,1),(3,16,1),(3,17,1),(3,18,0);

-- Cap 4 (Ergonomía): 14 presentes, 4 ausentes (15,16,17,18)
INSERT INTO cap_asistencia (capacitacion_id, participante_id, asistio) VALUES
(4,1,1),(4,2,1),(4,3,1),(4,4,1),(4,5,1),(4,6,1),(4,7,1),(4,8,1),(4,9,1),
(4,10,1),(4,11,1),(4,12,1),(4,13,1),(4,14,1),(4,15,0),(4,16,0),(4,17,0),(4,18,0);

-- Cap 5 (Primeros auxilios): 16 presentes, 2 ausentes (8,18)
INSERT INTO cap_asistencia (capacitacion_id, participante_id, asistio) VALUES
(5,1,1),(5,2,1),(5,3,1),(5,4,1),(5,5,1),(5,6,1),(5,7,1),(5,8,0),(5,9,1),
(5,10,1),(5,11,1),(5,12,1),(5,13,1),(5,14,1),(5,15,1),(5,16,1),(5,17,1),(5,18,0);

-- Cap 6 (Riesgo eléctrico): 13 presentes, 5 ausentes (14,15,16,17,18)
INSERT INTO cap_asistencia (capacitacion_id, participante_id, asistio) VALUES
(6,1,1),(6,2,1),(6,3,1),(6,4,1),(6,5,1),(6,6,1),(6,7,1),(6,8,1),(6,9,1),
(6,10,1),(6,11,1),(6,12,1),(6,13,1),(6,14,0),(6,15,0),(6,16,0),(6,17,0),(6,18,0);

-- ============================================================
-- Evaluaciones: Cap 1 (Inducción) y Cap 4 (Ergonomía TMERT)
-- Nota mínima aprobación: 60 puntos
-- ============================================================

-- Cap 1 (Inducción) — participantes 1-15 que asistieron
INSERT INTO cap_evaluaciones (capacitacion_id, participante_id, nota, aprobado) VALUES
(1,1,87,1),(1,2,92,1),(1,3,55,0),(1,4,78,1),(1,5,82,1),
(1,6,71,1),(1,7,68,1),(1,8,95,1),(1,9,63,1),(1,10,74,1),
(1,11,80,1),(1,12,88,1),(1,13,76,1),(1,14,90,1),(1,15,65,1);

-- Cap 4 (Ergonomía TMERT) — participantes 1-14 que asistieron
INSERT INTO cap_evaluaciones (capacitacion_id, participante_id, nota, aprobado) VALUES
(4,1,85,1),(4,2,78,1),(4,3,72,1),(4,4,90,1),(4,5,66,1),(4,6,82,1),(4,7,61,1),
(4,8,88,1),(4,9,75,1),(4,10,93,1),(4,11,70,1),(4,12,84,1),(4,13,77,1),(4,14,69,1);
