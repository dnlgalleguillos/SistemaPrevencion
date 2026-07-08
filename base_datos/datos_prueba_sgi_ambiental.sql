-- Datos iniciales SGI Fase 3 — Gestión Ambiental ISO 14001
-- Mall Calama · Desierto de Atacama · Región de Antofagasta

-- ══════════════════════════════════════════════
-- ASPECTOS E IMPACTOS AMBIENTALES (Cláusula 6.1.2)
-- Escala: Magnitud 1-5 × Frecuencia 1-5 = Significancia (máx 25)
-- Significativo si >= 9
-- ══════════════════════════════════════════════

INSERT INTO sgi_aspectos_impactos
  (proceso, aspecto, impacto, tipo_aspecto, condicion, factor_ambiental, magnitud, frecuencia, control_operacional, objetivo_asociado, responsable)
VALUES

-- CLIMATIZACIÓN / HVAC
('Climatización y HVAC', 'Consumo de energía eléctrica en sistemas de aire acondicionado',
 'Agotamiento de recursos energéticos no renovables y emisiones CO₂ en generación eléctrica',
 'Directo', 'Normal', 'Energía', 4, 5,
 'Programa de mantención preventiva de equipos HVAC. Termostatos programables. Revisión mensual de eficiencia.',
 'Reducir consumo eléctrico 10% anual', 'Daniel Galleguillos Cruz'),

('Climatización y HVAC', 'Emisión de gases refrigerantes HFC por fugas en equipos',
 'Contribución al cambio climático por efecto invernadero (HFC tienen alto potencial de calentamiento)',
 'Directo', 'Anormal', 'Aire', 4, 2,
 'Mantenimiento preventivo anual. Registro de cargas de refrigerante. Detección de fugas.',
 'Cero fugas de refrigerante no reportadas', 'Daniel Galleguillos Cruz'),

-- ILUMINACIÓN
('Iluminación interior y exterior', 'Consumo de energía eléctrica en iluminación',
 'Agotamiento de recursos energéticos no renovables',
 'Directo', 'Normal', 'Energía', 3, 5,
 'Tecnología LED en el 100% de puntos de luz. Sensores de movimiento en áreas de bajo tránsito. Apagado automático.',
 'Mantener consumo iluminación bajo línea base 2025', 'Daniel Galleguillos Cruz'),

-- LIMPIEZA E HIGIENE
('Limpieza y aseo de instalaciones', 'Consumo de agua en limpieza de pisos, baños y áreas comunes',
 'Agotamiento del recurso hídrico en zona con escasez estructural (Calama, cuenca del río Loa)',
 'Directo', 'Normal', 'Agua', 5, 5,
 'Equipos de limpieza de bajo consumo hídrico. Reutilización de agua de limpieza. Monitoreo de consumo mensual.',
 'Reducir consumo hídrico 15% respecto al año anterior', 'Daniel Galleguillos Cruz'),

('Limpieza y aseo de instalaciones', 'Uso de productos químicos de limpieza (detergentes, desinfectantes)',
 'Contaminación potencial de suelo y agua subterránea por vertido inadecuado',
 'Directo', 'Normal', 'Suelo', 3, 4,
 'Uso de productos biodegradables certificados. Hoja de datos de seguridad disponible. Capacitación a personal de aseo.',
 'Migrar al 100% a productos biodegradables en 2026', 'Daniel Galleguillos Cruz'),

('Limpieza y aseo de instalaciones', 'Generación de residuos sólidos domiciliarios y reciclables',
 'Contribución a relleno sanitario. Agotamiento de recursos por no reciclaje.',
 'Directo', 'Normal', 'Residuos', 3, 5,
 'Sistema de separación en origen: orgánicos, reciclables, generales. Contratos con gestores autorizados.',
 'Desviar 50% residuos del relleno sanitario mediante reciclaje', 'Daniel Galleguillos Cruz'),

-- FOOD COURT / PATIO DE COMIDAS
('Patio de comidas (Food Court)', 'Generación de residuos orgánicos y grasas de cocina',
 'Contaminación de suelo y agua por disposición inadecuada. Generación de olores y vectores.',
 'Directo', 'Normal', 'Residuos', 3, 5,
 'Separación de residuos orgánicos en origen. Trampas de grasa en desagües. Retiro por gestor autorizado.',
 'Cero vertidos de aceite a alcantarillado', 'Daniel Galleguillos Cruz'),

('Patio de comidas (Food Court)', 'Consumo de agua en cocinas y zona de alimentos',
 'Agotamiento del recurso hídrico en zona con restricción hídrica DGA',
 'Directo', 'Normal', 'Agua', 4, 5,
 'Grifería de bajo caudal. Revisión semanal de fugas. Concienciación a arrendatarios del food court.',
 'Reducir consumo de agua del food court 10% anual', 'Daniel Galleguillos Cruz'),

('Patio de comidas (Food Court)', 'Emisión de humos y vapores de cocción al exterior',
 'Contaminación del aire en zona con alta concentración de PM10 (zona saturada Calama)',
 'Directo', 'Normal', 'Aire', 2, 5,
 'Extractores y filtros en campanas. Mantenimiento semestral de filtros. Ductos correctamente sellados.',
 'Mantenimiento preventivo semestral de sistema de extracción', 'Daniel Galleguillos Cruz'),

-- ESTACIONAMIENTO
('Estacionamientos y zonas exteriores', 'Generación de polvo y material particulado (PM10) por movimiento vehicular',
 'Contaminación atmosférica en zona ya declarada saturada por PM10 (Calama)',
 'Directo', 'Normal', 'Aire', 4, 5,
 'Riego periódico de superficies. Mantención de pavimento. Letreros de velocidad máxima 20 km/h.',
 'Mantener acciones de control de polvo en estacionamiento', 'Daniel Galleguillos Cruz'),

('Estacionamientos y zonas exteriores', 'Derrame de aceites, combustibles y fluidos de vehículos en pavimento',
 'Contaminación de suelo y potencial infiltración a napas subterráneas',
 'Directo', 'Normal', 'Suelo', 3, 3,
 'Inspección visual periódica. Kit antiderrame disponible en portería. Procedimiento de respuesta a derrames.',
 'Respuesta a derrames en menos de 1 hora', 'Daniel Galleguillos Cruz'),

('Estacionamientos y zonas exteriores', 'Generación de residuos de baterías y neumáticos fuera de uso',
 'Contaminación de suelo y agua por residuos peligrosos (plomo en baterías, hidrocarburos en neumáticos)',
 'Directo', 'Normal', 'Residuos', 4, 2,
 'Acopio separado de baterías y neumáticos. Entrega a gestor autorizado. Registro de manifiestos.',
 'Disposición 100% de neumáticos y baterías con gestor autorizado', 'Daniel Galleguillos Cruz'),

-- MANTENCIÓN DE INSTALACIONES
('Mantención y reparaciones', 'Generación de RAEE (equipos electrónicos, luminarias, equipos de cómputo)',
 'Contaminación de suelo y agua por metales pesados (mercurio, plomo, cadmio)',
 'Directo', 'Normal', 'Residuos', 4, 3,
 'Acopio diferenciado de RAEE. Convenio con gestor autorizado Ley REP. Inventario de equipos.',
 'Disposición 100% RAEE mediante Ley REP en 2026', 'Daniel Galleguillos Cruz'),

('Mantención y reparaciones', 'Uso de pinturas, solventes y materiales de construcción',
 'Emisión de COV (compuestos orgánicos volátiles) al aire. Contaminación de suelo por residuos.',
 'Directo', 'Anormal', 'Aire', 3, 2,
 'Uso preferente de pinturas base agua. Ventilación forzada en trabajos con solventes. Gestión RESPEL.',
 'Utilizar solo pinturas con bajo contenido de COV', 'Daniel Galleguillos Cruz'),

-- BAÑOS PÚBLICOS
('Baños y servicios higiénicos públicos', 'Consumo de agua en sanitarios y lavamanos',
 'Agotamiento del recurso hídrico (crítico en Calama por escasez hídrica)',
 'Directo', 'Normal', 'Agua', 4, 5,
 'Sanitarios con descarga dual. Grifería temporizada. Revisión semanal de fugas. Cartelería de ahorro.',
 'Reducir consumo hídrico en SSHH 15% respecto a línea base', 'Daniel Galleguillos Cruz'),

-- GENERACIÓN DE ENERGÍA DE RESPALDO
('Grupo electrógeno (emergencia)', 'Emisión de gases de combustión (CO, NOx, material particulado)',
 'Contaminación del aire en zona sensible (área urbana Calama)',
 'Directo', 'Emergencia', 'Aire', 3, 1,
 'Mantención preventiva semestral. Pruebas de carga en días y horarios acordados con vecinos.',
 'Pruebas de grupo electrógeno con duración mínima necesaria', 'Daniel Galleguillos Cruz'),

('Grupo electrógeno (emergencia)', 'Almacenamiento y consumo de combustible diésel',
 'Riesgo de derrame y contaminación de suelo en zona árida de alta sensibilidad',
 'Directo', 'Anormal', 'Suelo', 4, 1,
 'Estanque con bandeja de contención. Inspección mensual de estanque. Procedimiento de carga.',
 'Mantener integridad del sistema de contención de combustible', 'Daniel Galleguillos Cruz'),

-- ADMINISTRACIÓN Y OFICINAS
('Oficinas administrativas', 'Consumo de papel y material de oficina',
 'Deforestación y agotamiento de recursos naturales',
 'Directo', 'Normal', 'Residuos', 2, 4,
 'Política de impresión responsable (doble cara). Digitalización de documentos. Reciclaje de papel.',
 'Reducir consumo de papel 20% mediante digitalización', 'Daniel Galleguillos Cruz');

-- ══════════════════════════════════════════════
-- GESTIÓN DE RESIDUOS — Registros mensuales 2026
-- ══════════════════════════════════════════════

INSERT INTO sgi_residuos (mes, tipo_residuo, descripcion, cantidad_kg, gestor_autorizado, disposicion_final, numero_manifiesto) VALUES
-- Enero 2026
('2026-01', 'Domiciliario', 'Residuos generales de locales comerciales y áreas comunes', 8420, 'Servicio Municipal Calama', 'Relleno Sanitario El Inca', NULL),
('2026-01', 'Reciclable', 'Cartones, plásticos PET y vidrio de locales', 1240, 'Triciclos Chile', 'Planta de reciclaje Calama', NULL),
('2026-01', 'Orgánico', 'Residuos orgánicos del food court', 980, 'Servicio Municipal Calama', 'Relleno Sanitario El Inca', NULL),
('2026-01', 'Peligroso', 'Aceites usados y filtros de mantención HVAC', 45, 'Sertrans', 'Co-procesamiento cementero', 'MAN-2026-001'),
-- Febrero 2026
('2026-02', 'Domiciliario', 'Residuos generales', 7980, 'Servicio Municipal Calama', 'Relleno Sanitario El Inca', NULL),
('2026-02', 'Reciclable', 'Cartones, plásticos PET y vidrio', 1180, 'Triciclos Chile', 'Planta de reciclaje Calama', NULL),
('2026-02', 'Orgánico', 'Residuos orgánicos del food court', 910, 'Servicio Municipal Calama', 'Relleno Sanitario El Inca', NULL),
('2026-02', 'RAEE', 'Equipos electrónicos en desuso (monitores, teclados)', 120, 'Recycla Chile', 'Planta RAEE Santiago', 'RAEE-2026-001'),
-- Marzo 2026
('2026-03', 'Domiciliario', 'Residuos generales', 8650, 'Servicio Municipal Calama', 'Relleno Sanitario El Inca', NULL),
('2026-03', 'Reciclable', 'Cartones, plásticos PET y vidrio', 1320, 'Triciclos Chile', 'Planta de reciclaje Calama', NULL),
('2026-03', 'Orgánico', 'Residuos orgánicos del food court', 1050, 'Servicio Municipal Calama', 'Relleno Sanitario El Inca', NULL),
('2026-03', 'Peligroso', 'Baterías plomo-ácido de vehículos (estacionamiento)', 38, 'Sertrans', 'Fundición metales Antofagasta', 'MAN-2026-002'),
-- Abril 2026
('2026-04', 'Domiciliario', 'Residuos generales', 8100, 'Servicio Municipal Calama', 'Relleno Sanitario El Inca', NULL),
('2026-04', 'Reciclable', 'Cartones, plásticos PET y vidrio', 1290, 'Triciclos Chile', 'Planta de reciclaje Calama', NULL),
('2026-04', 'Orgánico', 'Residuos orgánicos del food court', 990, 'Servicio Municipal Calama', 'Relleno Sanitario El Inca', NULL),
-- Mayo 2026
('2026-05', 'Domiciliario', 'Residuos generales', 8350, 'Servicio Municipal Calama', 'Relleno Sanitario El Inca', NULL),
('2026-05', 'Reciclable', 'Cartones, plásticos PET y vidrio', 1410, 'Triciclos Chile', 'Planta de reciclaje Calama', NULL),
('2026-05', 'Orgánico', 'Residuos orgánicos del food court', 1020, 'Servicio Municipal Calama', 'Relleno Sanitario El Inca', NULL),
('2026-05', 'Peligroso', 'Fluorescentes y luminarias con mercurio', 22, 'Sertrans', 'Co-procesamiento cementero', 'MAN-2026-003'),
-- Junio 2026
('2026-06', 'Domiciliario', 'Residuos generales', 7900, 'Servicio Municipal Calama', 'Relleno Sanitario El Inca', NULL),
('2026-06', 'Reciclable', 'Cartones, plásticos PET y vidrio', 1350, 'Triciclos Chile', 'Planta de reciclaje Calama', NULL),
('2026-06', 'Orgánico', 'Residuos orgánicos del food court', 960, 'Servicio Municipal Calama', 'Relleno Sanitario El Inca', NULL);

-- ══════════════════════════════════════════════
-- CONSUMO DE RECURSOS — Registros mensuales 2026
-- ══════════════════════════════════════════════

INSERT INTO sgi_consumos (mes, tipo, valor, unidad, meta, costo) VALUES
-- AGUA (m³) — Meta: reducir vs año anterior. Calama: tarifa alta por escasez
('2026-01', 'Agua', 1840, 'm³', 1750, 4416000),
('2026-02', 'Agua', 1760, 'm³', 1750, 4224000),
('2026-03', 'Agua', 1920, 'm³', 1750, 4608000),
('2026-04', 'Agua', 1690, 'm³', 1750, 4056000),
('2026-05', 'Agua', 1780, 'm³', 1750, 4272000),
('2026-06', 'Agua', 1850, 'm³', 1750, 4440000),
-- ELECTRICIDAD (kWh) — Principal consumo. Alto por climatización en desierto
('2026-01', 'Electricidad', 284600, 'kWh', 270000, 42690000),
('2026-02', 'Electricidad', 271400, 'kWh', 270000, 40710000),
('2026-03', 'Electricidad', 263800, 'kWh', 270000, 39570000),
('2026-04', 'Electricidad', 258200, 'kWh', 270000, 38730000),
('2026-05', 'Electricidad', 267900, 'kWh', 270000, 40185000),
('2026-06', 'Electricidad', 291400, 'kWh', 270000, 43710000),
-- GAS NATURAL (m³) — Cocinas del food court y calefacción invernal
('2026-01', 'Gas Natural', 1240, 'm³', 1200, 992000),
('2026-02', 'Gas Natural', 1180, 'm³', 1200, 944000),
('2026-03', 'Gas Natural', 980, 'm³', 1200, 784000),
('2026-04', 'Gas Natural', 890, 'm³', 1200, 712000),
('2026-05', 'Gas Natural', 820, 'm³', 1200, 656000),
('2026-06', 'Gas Natural', 910, 'm³', 1200, 728000),
-- COMBUSTIBLE DIÉSEL (litros) — Grupo electrógeno de emergencia
('2026-01', 'Combustible Diésel', 180, 'litros', 200, 216000),
('2026-02', 'Combustible Diésel', 0, 'litros', 200, 0),
('2026-03', 'Combustible Diésel', 0, 'litros', 200, 0),
('2026-04', 'Combustible Diésel', 220, 'litros', 200, 264000),
('2026-05', 'Combustible Diésel', 0, 'litros', 200, 0),
('2026-06', 'Combustible Diésel', 0, 'litros', 200, 0);
