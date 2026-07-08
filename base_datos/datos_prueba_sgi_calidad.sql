-- Datos iniciales SGI Fase 4 — Gestión de Calidad ISO 9001
-- Mall Calama · Región de Antofagasta

-- ══════════════════════════════════════════════
-- MAPA DE PROCESOS (Cláusula 4.4)
-- ══════════════════════════════════════════════

INSERT INTO sgi_procesos (nombre, tipo, descripcion, objetivo, entradas, salidas, indicador, responsable) VALUES

-- PROCESOS ESTRATÉGICOS
('Planificación y Gestión SGI',          'Estratégico',
 'Planificación, revisión y mejora del Sistema de Gestión Integrado (ISO 9001/14001/45001)',
 'Asegurar la eficacia del SGI y el cumplimiento de los objetivos estratégicos del mall',
 'Resultados de auditorías, revisiones anteriores, indicadores SGI, requisitos partes interesadas',
 'Política SGI actualizada, objetivos e indicadores, programas de mejora, informe revisión dirección',
 'N° de objetivos SGI cumplidos / total objetivos', 'Gerencia Mall'),

('Gestión Financiera y Comercial',       'Estratégico',
 'Administración de contratos de arriendo, facturación, proyecciones de ocupación y rentabilidad',
 'Maximizar la tasa de ocupación de locales y la rentabilidad del centro comercial',
 'Contratos de arriendo, solicitudes de nuevos arrendatarios, indicadores de mercado retail',
 'Contratos vigentes, reportes de ocupación, proyecciones financieras, nuevos contratos',
 'Tasa de ocupación de locales (%)', 'Gerencia Comercial'),

('Comunicaciones y Marketing',           'Estratégico',
 'Estrategia de comunicación, campañas de marketing y gestión de imagen del mall',
 'Incrementar el flujo de visitantes y fortalecer la imagen del mall en Calama',
 'Análisis de mercado, feedback de visitantes, calendario comercial, presupuesto marketing',
 'Campañas ejecutadas, indicadores de afluencia, encuestas de satisfacción, presencia digital',
 'Índice satisfacción visitantes (1-5)', 'Jefe de Marketing'),

-- PROCESOS OPERATIVOS
('Atención y Servicios al Visitante',    'Operativo',
 'Recepción, información, servicios de primera necesidad y experiencia del cliente en el mall',
 'Garantizar una experiencia de visita satisfactoria para todos los clientes del mall',
 'Flujo de visitantes, solicitudes de información, reclamos y sugerencias de clientes',
 'Visitantes atendidos, reclamos resueltos, índice de satisfacción, tiempo de respuesta',
 'Tiempo promedio respuesta reclamos (horas)', 'Jefe de Atención al Cliente'),

('Gestión de Arrendatarios',             'Operativo',
 'Administración de la relación con los arrendatarios del mall, solicitudes de servicio y contratos',
 'Mantener una relación satisfactoria con los arrendatarios y alta tasa de renovación de contratos',
 'Solicitudes de arrendatarios, vencimientos de contrato, reportes de mantención',
 'Servicios entregados, contratos renovados, solicitudes resueltas en plazo',
 'Tiempo respuesta solicitudes arrendatarios (horas)', 'Administrador de Contratos'),

('Gestión de Emergencias y Seguridad',   'Operativo',
 'Respuesta a emergencias (evacuaciones, incendios, accidentes), seguridad física de instalaciones',
 'Garantizar la seguridad de visitantes y trabajadores ante cualquier tipo de emergencia',
 'Plan de emergencia, registros de incidentes, programa de simulacros, informes CPHS',
 'Simulacros ejecutados, tiempos de respuesta a emergencias, informes de incidentes',
 'N° simulacros realizados vs programados (%)', 'Jefe de Seguridad'),

('Gestión de Eventos y Activaciones',    'Operativo',
 'Organización de eventos, ferias, activaciones de marca y actividades especiales en el mall',
 'Generar atractivo adicional al mall y aumentar la afluencia de público',
 'Solicitudes de arrendatarios, calendario de eventos, presupuesto disponible',
 'Eventos realizados, afluencia registrada, satisfacción de participantes',
 'N° de eventos realizados / programados', 'Coordinador de Eventos'),

-- PROCESOS DE APOYO
('Mantención de Instalaciones',          'Apoyo',
 'Mantenimiento preventivo y correctivo de infraestructura, HVAC, ascensores, eléctricas y sanitarias',
 'Asegurar la disponibilidad y correcto funcionamiento de todas las instalaciones del mall',
 'Programa de mantención preventiva, reportes de fallas, solicitudes de arrendatarios',
 'Órdenes de trabajo ejecutadas, disponibilidad de instalaciones, consumo energético',
 'Disponibilidad instalaciones críticas (%)', 'Jefe de Mantención'),

('Limpieza y Gestión de Residuos',       'Apoyo',
 'Aseo de áreas comunes, baños, estacionamiento y gestión de residuos sólidos del mall',
 'Mantener estándares de limpieza e higiene y cumplir con gestión ambiental de residuos',
 'Programa de limpieza, solicitudes de emergencia, registros de residuos generados',
 'Áreas limpias verificadas, kg residuos por tipo, tasa de reciclaje',
 'Tasa de reciclaje de residuos (%)', 'Supervisora de Aseo'),

('Seguridad y Vigilancia Privada',       'Apoyo',
 'Control de accesos, rondas de seguridad, CCTV, prevención de pérdidas en el mall',
 'Prevenir robos, incidentes y garantizar el orden en las instalaciones',
 'Plan de seguridad, dotación de guardias, cámaras CCTV activas, reportes de incidentes',
 'Incidentes registrados, robos prevenidos, accesos controlados',
 'N° incidentes de seguridad mensuales', 'Jefe de Seguridad'),

('Gestión de Recursos Humanos',          'Apoyo',
 'Contratación, capacitación, bienestar y administración del personal propio del mall',
 'Contar con el personal calificado y motivado necesario para operar el mall eficientemente',
 'Dotación requerida, CV postulantes, programa de capacitaciones, evaluaciones de desempeño',
 'Personal contratado, capacitaciones ejecutadas, tasa de rotación, evaluaciones realizadas',
 'Tasa de rotación de personal (%)', 'RRHH / Administración'),

('Compras y Gestión de Proveedores',     'Apoyo',
 'Selección, evaluación y gestión de proveedores de bienes y servicios para el mall',
 'Asegurar el suministro oportuno de bienes y servicios con calidad y precio adecuados',
 'Solicitudes de compra, presupuestos aprobados, base de datos de proveedores',
 'Órdenes de compra emitidas, evaluaciones de proveedores, contratos vigentes',
 'Proveedores evaluados anualmente (%)', 'Jefe de Administración');

-- ══════════════════════════════════════════════
-- INDICADORES KPI (Cláusula 9.1)
-- ══════════════════════════════════════════════

INSERT INTO sgi_kpi (nombre, descripcion, formula, unidad, meta, tipo_meta, frecuencia, proceso, norma_sgi, responsable) VALUES
('Tasa de ocupación de locales',
 'Porcentaje de locales del mall que se encuentran arrendados y en operación',
 '(Locales arrendados / Total locales disponibles) × 100',
 '%', 95, 'mayor_igual', 'Mensual', 'Gestión Financiera y Comercial', '9001', 'Gerencia Comercial'),

('Índice de satisfacción de visitantes',
 'Puntaje promedio de encuestas de satisfacción aplicadas a visitantes del mall (escala 1-5)',
 'Suma de puntajes / N° encuestas aplicadas',
 'pts (1-5)', 4.0, 'mayor_igual', 'Mensual', 'Atención y Servicios al Visitante', '9001', 'Jefe Atención al Cliente'),

('Tiempo promedio respuesta a reclamos',
 'Tiempo promedio en horas desde la recepción de un reclamo hasta la entrega de respuesta al cliente',
 'Suma horas respuesta / N° reclamos del período',
 'horas', 48, 'menor_igual', 'Mensual', 'Atención y Servicios al Visitante', '9001', 'Jefe Atención al Cliente'),

('Disponibilidad instalaciones críticas',
 'Porcentaje del tiempo en que HVAC, ascensores y escaleras mecánicas estuvieron operativos',
 '(Horas operativas / Horas totales período) × 100',
 '%', 99, 'mayor_igual', 'Mensual', 'Mantención de Instalaciones', '9001', 'Jefe de Mantención'),

('No conformidades cerradas en plazo',
 'Porcentaje de no conformidades abiertas en el período que fueron cerradas antes del plazo comprometido',
 '(NC cerradas en plazo / Total NC cerradas en período) × 100',
 '%', 90, 'mayor_igual', 'Mensual', 'Planificación y Gestión SGI', '9001', 'Daniel Galleguillos Cruz'),

('Reclamos SERNAC recibidos',
 'Número de reclamos formales ingresados ante el SERNAC contra el mall o sus arrendatarios',
 'Conteo de reclamos SERNAC en el período',
 'reclamos', 0, 'menor_igual', 'Mensual', 'Atención y Servicios al Visitante', '9001', 'Jefe Atención al Cliente'),

('Tasa de reciclaje de residuos',
 'Porcentaje del total de residuos generados que fue derivado a reciclaje (no a relleno sanitario)',
 '(kg reciclables / kg totales generados) × 100',
 '%', 30, 'mayor_igual', 'Mensual', 'Limpieza y Gestión de Residuos', '14001', 'Supervisora de Aseo'),

('Accidentabilidad (tasa)',
 'Tasa de accidentabilidad mensual del personal propio del mall',
 '(N° accidentes con tiempo perdido / Promedio trabajadores) × 100',
 '%', 0, 'menor_igual', 'Mensual', 'Gestión de Emergencias y Seguridad', '45001', 'Daniel Galleguillos Cruz');

-- KPI Registros — 6 meses 2026
INSERT INTO sgi_kpi_registros (kpi_id, periodo, valor, observaciones) VALUES
-- KPI 1: Tasa ocupación locales
(1,'2026-01',91.2,'2 locales vacantes en zona comida'),
(1,'2026-02',91.8,'Sin cambios'),
(1,'2026-03',93.4,'Nuevo arrendatario sección tecnología'),
(1,'2026-04',94.1,'Negociación con interesado en local vacante'),
(1,'2026-05',95.0,'Meta alcanzada por primera vez'),
(1,'2026-06',94.5,'Una tienda en proceso de renovación'),
-- KPI 2: Satisfacción visitantes
(2,'2026-01',3.8,'Quejas sobre temperatura en patio comidas'),
(2,'2026-02',3.9,'Mejora en señalética'),
(2,'2026-03',4.0,'Meta alcanzada'),
(2,'2026-04',4.1,'Encuesta post-evento San Patricio'),
(2,'2026-05',4.0,'Dentro de meta'),
(2,'2026-06',4.2,'Mejora notable en limpieza'),
-- KPI 3: Tiempo respuesta reclamos (horas)
(3,'2026-01',52,'Reclamo HVAC tardó 96 hrs'),
(3,'2026-02',48,'Alcanzando meta'),
(3,'2026-03',45,'Nuevo protocolo de reclamos implementado'),
(3,'2026-04',40,'Mejora sostenida'),
(3,'2026-05',38,'Dentro de meta'),
(3,'2026-06',35,'Mejor registro del año'),
-- KPI 4: Disponibilidad instalaciones
(4,'2026-01',98.5,'Falla ascensor zona A: 11 hrs'),
(4,'2026-02',99.1,'Sin incidentes mayores'),
(4,'2026-03',99.0,'Mantención preventiva en rango'),
(4,'2026-04',99.3,'Excelente mes'),
(4,'2026-05',98.8,'Falla escalera mecánica: 6 hrs'),
(4,'2026-06',99.2,'Dentro de meta'),
-- KPI 5: NC cerradas en plazo
(5,'2026-01',75.0,'3 NC vencidas sin cierre'),
(5,'2026-02',80.0,'Mejora tras revisión de plazos'),
(5,'2026-03',85.0,'Tendencia positiva'),
(5,'2026-04',90.0,'Meta alcanzada'),
(5,'2026-05',88.0,'Una NC cerrada fuera de plazo'),
(5,'2026-06',92.0,'Mejor registro del año'),
-- KPI 6: Reclamos SERNAC
(6,'2026-01',2,'Reclamo por garantía en tienda de electrónica'),
(6,'2026-02',1,'Reclamo por no devolución'),
(6,'2026-03',1,'Reclamo por publicidad engañosa'),
(6,'2026-04',0,'Sin reclamos SERNAC'),
(6,'2026-05',0,'Sin reclamos SERNAC'),
(6,'2026-06',1,'Reclamo por acceso discapacitados'),
-- KPI 7: Tasa reciclaje
(7,'2026-01',12.8,'Por debajo de meta. Sin programa formal aún'),
(7,'2026-02',12.9,'Sin variación'),
(7,'2026-03',13.2,'Inicio programa reciclaje con Triciclos Chile'),
(7,'2026-04',13.7,'Mejora gradual'),
(7,'2026-05',14.5,'Capacitación a arrendatarios en separación'),
(7,'2026-06',14.6,'Meta 30% aún lejana, plan de acción requerido'),
-- KPI 8: Accidentabilidad
(8,'2026-01',0.0,'Sin accidentes'),
(8,'2026-02',0.8,'1 accidente leve: caída en bodega'),
(8,'2026-03',0.0,'Sin accidentes'),
(8,'2026-04',0.0,'Sin accidentes'),
(8,'2026-05',0.8,'1 accidente leve: corte en cocina food court'),
(8,'2026-06',0.0,'Sin accidentes');

-- ══════════════════════════════════════════════
-- NO CONFORMIDADES Y ACCIONES CORRECTIVAS (Cláusula 10.2)
-- ══════════════════════════════════════════════

INSERT INTO sgi_no_conformidades
  (codigo, fecha_deteccion, origen, norma_sgi, descripcion, accion_inmediata, causa_raiz, accion_correctiva, responsable, fecha_compromiso, fecha_cierre, estado, eficacia, observaciones)
VALUES
('NC-2026-001', '2026-01-15', 'Inspección SST', '45001',
 'Trabajador de empresa contratista (aseo) encontrado sin zapatos de seguridad en zona de carga y descarga, área de riesgo de caída de objetos.',
 'Suspensión temporal de actividad. Notificación inmediata al supervisor de la contratista. Entrega de EPP provisional.',
 'La empresa contratista no contaba con procedimiento de verificación de EPP al inicio de turno. Falta de supervisión.',
 'Incluir verificación de EPP en check-list de ingreso de contratistas. Capacitación a supervisores. Multa contractual a empresa.',
 'Daniel Galleguillos Cruz', '2026-02-15', '2026-02-10', 'Cerrada', 'Eficaz',
 'Se verificó implementación de check-list en 3 inspecciones posteriores sin reincidencia.'),

('NC-2026-002', '2026-01-22', 'Inspección SST', '14001',
 'Bodega de residuos peligrosos (lubricantes usados) sin bandeja de contención. Riesgo de derrame al suelo.',
 'Cierre temporal de bodega. Traslado de residuos a zona de contención provisional.',
 'Bodega habilitada sin considerar requisito DS N°148 de bandeja de contención antiderrame.',
 'Instalación de bandeja de contención metálica. Actualización de procedimiento de almacenamiento RESPEL.',
 'Jefe de Mantención', '2026-02-28', '2026-02-25', 'Cerrada', 'Eficaz',
 'Bandeja instalada y aprobada en reinspección.'),

('NC-2026-003', '2026-02-08', 'Reclamo cliente', '9001',
 'Arrendatario (tienda de calzado) reportó demora de 5 días hábiles en reparación de sistema de climatización, impactando sus ventas durante período de alta temperatura en Calama.',
 'Reparación de emergencia habilitada. Compensación económica parcial al arrendatario por afectación.',
 'No existía procedimiento de priorización de solicitudes urgentes de mantención. Falta de SLA documentado.',
 'Elaborar e implementar procedimiento de Niveles de Servicio (SLA) para mantención de HVAC. Prioridades: 4 hrs crítico, 24 hrs urgente, 72 hrs normal.',
 'Jefe de Mantención', '2026-03-31', '2026-03-28', 'Cerrada', 'Eficaz',
 'SLA implementado. Siguiente reclamo de mismo tipo resuelto en 18 hrs.'),

('NC-2026-004', '2026-02-20', 'Auditoría interna', '45001',
 'Procedimiento de trabajo seguro para labores de mantención eléctrica en tableros de alta tensión desactualizado desde 2023, sin incluir requisitos de bloqueo y etiquetado (LOTO).',
 'Prohibición de trabajo en tableros de alta tensión hasta actualización del procedimiento.',
 'El proceso de revisión periódica de procedimientos no tenía responsable ni frecuencia definida.',
 'Actualizar procedimiento incluyendo LOTO. Capacitar a equipo de mantención. Definir calendario de revisión de procedimientos (anual).',
 'Daniel Galleguillos Cruz', '2026-04-30', NULL, 'En proceso', NULL,
 'Borrador de procedimiento en revisión. Capacitación programada para julio 2026.'),

('NC-2026-005', '2026-03-12', 'Reclamo cliente', '9001',
 'Reclamo SERNAC ingresado por cliente de tienda de electrónica: no se respetó garantía legal de 3 meses para televisor defectuoso.',
 'Contacto inmediato con arrendatario. Mediación con cliente afectado.',
 'El arrendatario desconocía los requisitos de la Ley N°19.496 sobre garantía legal.',
 'Taller obligatorio de normativa del consumidor para todos los arrendatarios. Incluir cláusula de cumplimiento LPC en contratos de arriendo.',
 'Administrador de Contratos', '2026-04-30', '2026-04-15', 'Cerrada', 'Eficaz',
 'Taller realizado con 34 arrendatarios. Sin nuevos reclamos SERNAC en abril y mayo.'),

('NC-2026-006', '2026-04-18', 'Auditoría interna', '14001',
 'Ausencia de registro de manifiestos de residuos peligrosos para los primeros 3 meses del año. DS N°148 exige manifiestos para todo traslado de RESPEL.',
 'Contacto con gestor Sertrans para obtener copia de manifiestos retrospectivos.',
 'El procedimiento de gestión de RESPEL no contemplaba la custodia y archivo de manifiestos.',
 'Actualizar procedimiento RESPEL con responsabilidad de archivo de manifiestos. Implementar carpeta digital de manifiestos en sistema.',
 'Daniel Galleguillos Cruz', '2026-05-31', '2026-05-20', 'Cerrada', 'Eficaz',
 'Manifiestos archivados digitalmente. Procedimiento actualizado.'),

('NC-2026-007', '2026-05-05', 'CPHS', '45001',
 'Simulacro de evacuación del semestre no realizado según programa anual de emergencias. El programa contemplaba un simulacro en abril 2026.',
 'Reprogramar simulacro para junio 2026. Notificar a Bomberos Calama.',
 'No existía responsable formal del programa de emergencias que garantizara la ejecución.',
 'Designar formalmente al Jefe de Seguridad como responsable del programa de emergencias. Agregar control en reunión mensual CPHS.',
 'Jefe de Seguridad', '2026-06-30', NULL, 'En proceso', NULL,
 'Simulacro programado para el 25 de junio. Notificación enviada a Bomberos 2da Compañía Calama.'),

('NC-2026-008', '2026-06-10', 'Auto-detección', '14001',
 'Consumo de agua en junio (1.850 m³) supera la meta mensual (1.750 m³) en un 5.7%. Tercer mes consecutivo sobre meta.',
 'Revisión inmediata de instalaciones sanitarias. Detección de fuga en baños zona B.',
 'Fuga de agua no detectada en tiempo oportuno. Falta de sistema de monitoreo continuo del consumo hídrico.',
 'Reparación inmediata de fuga. Instalar medidores de consumo por zona. Implementar revisión semanal de consumo hídrico.',
 'Jefe de Mantención', '2026-07-31', NULL, 'Abierta', NULL,
 'Fuga reparada el 12 junio. Plan de medidores por zona en elaboración.');

-- ══════════════════════════════════════════════
-- SATISFACCIÓN DEL CLIENTE (Cláusula 9.1.2)
-- ══════════════════════════════════════════════

INSERT INTO sgi_satisfaccion (fecha, tipo, origen, area, descripcion, accion_tomada, estado, fecha_respuesta, satisfecho) VALUES
('2026-01-08', 'Reclamo', 'Libro de reclamos', 'Baños',
 'Baños del segundo piso sin papel higiénico ni jabón durante la mañana del sábado.',
 'Reposición inmediata. Ajuste de frecuencia de revisión de baños en fin de semana a cada 30 minutos.',
 'Cerrado', '2026-01-08', 1),

('2026-01-22', 'Reclamo', 'SERNAC', 'Tiendas arrendatarias',
 'Cliente no recibió devolución por producto con defecto en tienda de electrónica dentro del plazo legal de 10 días.',
 'Mediación con arrendatario. Se realizó devolución. Capacitación LPC a arrendatario.',
 'Cerrado', '2026-02-01', 1),

('2026-02-03', 'Sugerencia', 'Presencial', 'Estacionamiento',
 'Sugiere ampliar la señalética de estacionamientos para personas con discapacidad, ya que hay confusión entre los espacios.',
 'Revisión de señalética. Se agregaron 4 señales adicionales y se repintaron los espacios.',
 'Cerrado', '2026-02-15', 1),

('2026-02-18', 'Reclamo', 'Email', 'Climatización',
 'Temperatura excesiva en sector de comida rápida. Clientes y trabajadores de arrendatarios reportan malestar.',
 'Revisión urgente HVAC del sector. Reajuste de temperatura. Reparación completada en 18 hrs.',
 'Cerrado', '2026-02-19', 1),

('2026-03-07', 'Felicitación', 'Redes sociales', 'Atención',
 'Elogio en Instagram por la atención del personal de información ante extravío de menor en el mall.',
 'Reconocimiento formal a los funcionarios involucrados. Difusión interna.',
 'Cerrado', '2026-03-07', 1),

('2026-03-15', 'Reclamo', 'SERNAC', 'Tiendas arrendatarias',
 'Publicidad engañosa en vitrina de tienda de ropa: precio exhibido no coincidía con precio cobrado en caja.',
 'Retiro inmediato de publicidad incorrecta. Notificación formal al arrendatario. Revisión de toda la vitrina.',
 'Cerrado', '2026-03-22', 1),

('2026-04-11', 'Consulta', 'Teléfono', 'General',
 'Consulta sobre horarios de atención especiales durante Semana Santa.',
 'Información entregada. Se sugirió actualizar el sitio web con horarios especiales.',
 'Cerrado', '2026-04-11', 1),

('2026-04-29', 'Sugerencia', 'Presencial', 'Food Court',
 'Sugiere habilitar zona de lactancia privada en el patio de comidas.',
 'Evaluación de espacios disponibles. Se habilitó espacio adecuado en zona de servicios.',
 'Cerrado', '2026-05-15', 1),

('2026-05-20', 'Reclamo', 'Libro de reclamos', 'Estacionamiento',
 'Barrera del estacionamiento no funcionó por 2 horas, generando filas y cobros incorrectos.',
 'Reparación en terreno. Devolución de cobros indebidos. Compensación con ticket de validación.',
 'Cerrado', '2026-05-20', 1),

('2026-06-05', 'Reclamo', 'SERNAC', 'Accesibilidad',
 'Reclamo por rampa de acceso bloqueada por objetos de mantenimiento durante 3 días consecutivos.',
 'Retiro inmediato de obstáculos. Protocolo de accesibilidad durante mantenimiento implementado.',
 'Cerrado', '2026-06-08', 1),

('2026-06-18', 'Reclamo', 'Email', 'Seguridad',
 'Cliente reporta que vehículo fue rayado en estacionamiento. Solicita revisión de cámaras.',
 'Revisión de CCTV. No se logró identificar al autor. Se ofreció número de caso para seguro.',
 'Cerrado', '2026-06-20', 0),

('2026-06-25', 'Sugerencia', 'Redes sociales', 'General',
 'Solicitud de implementar puntos de reciclaje visibles en las áreas comunes del mall.',
 'Evaluación de ubicaciones. Proyecto de puntos de reciclaje incluido en plan ambiental 2026.',
 'En gestión', NULL, NULL);
