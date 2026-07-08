-- Datos iniciales SGI — Fase 1
-- Contexto organizacional del Mall Calama

INSERT INTO sgi_contexto (mision, vision, alcance, politica_calidad, politica_ambiental, politica_sst, actualizado_por)
VALUES (
  'Entregar a nuestros clientes y arrendatarios una experiencia comercial de excelencia, en un entorno seguro, sostenible y de calidad, contribuyendo al desarrollo de la comunidad de Calama y la Región de Antofagasta.',
  'Ser el centro comercial líder del norte de Chile, reconocido por su compromiso con la calidad del servicio, la protección del medioambiente desértico y la seguridad y salud de nuestros trabajadores y visitantes.',
  'Todas las actividades, servicios y procesos desarrollados en las instalaciones del Mall Calama, incluyendo operaciones propias, servicios de mantención, seguridad, limpieza y coordinación con arrendatarios.',
  'Mall Calama se compromete a satisfacer los requisitos de sus clientes y partes interesadas mediante la mejora continua de sus procesos, la excelencia en el servicio y el cumplimiento de los requisitos de la norma ISO 9001:2015.',
  'Mall Calama se compromete a prevenir la contaminación ambiental, gestionar eficientemente el consumo de agua y energía en el contexto desértico de la región de Antofagasta, gestionar adecuadamente los residuos y cumplir con la legislación ambiental vigente, incluyendo normativas de la SMA.',
  'Mall Calama se compromete a proporcionar condiciones de trabajo seguras y saludables para la prevención de lesiones y enfermedades, eliminando los peligros y reduciendo los riesgos para la SST, consultando y participando a los trabajadores, y mejorando continuamente el desempeño de la SST.',
  'Daniel Galleguillos Cruz'
);

-- Partes interesadas del Mall Calama

INSERT INTO sgi_partes_interesadas (nombre, tipo, descripcion, necesidades, expectativas, nivel_interes, nivel_influencia, normas_aplicables, requisitos) VALUES
('Arrendatarios del Mall', 'Interno', 'Tiendas, restaurantes y servicios que operan dentro del mall', 'Espacios funcionales, flujo de clientes, mantención de áreas comunes', 'Rentabilidad, buena imagen del centro comercial, seguridad', 'Alto', 'Alto', '9001,45001', 'Contratos de arriendo, cumplimiento de protocolos SST, estándares de calidad del mall'),
('Trabajadores propios', 'Interno', 'Personal de planta del mall: administración, seguridad, mantención, limpieza', 'Condiciones laborales seguras, capacitación, EPP adecuado', 'Estabilidad laboral, reconocimiento, ambiente de trabajo saludable', 'Alto', 'Alto', '9001,14001,45001', 'Ley 16.744, DS N°44, DS N°67, Código del Trabajo, Ley Karin'),
('Visitantes y clientes', 'Externo', 'Público general que visita el mall de Calama y la región', 'Seguridad, limpieza, accesibilidad, variedad de servicios', 'Experiencia de compra satisfactoria, espacios confortables', 'Alto', 'Medio', '9001', 'Ley del Consumidor, Ordenanza de Accesibilidad Universal'),
('Municipalidad de Calama', 'Externo', 'Gobierno local de la ciudad de Calama', 'Cumplimiento de normativas municipales, generación de empleo local', 'Contribución al desarrollo económico de la ciudad, pago de permisos', 'Medio', 'Alto', '14001', 'Permisos municipales, Ordenanzas locales, Plan de Desarrollo Comunal'),
('Comunidades Lickan Antay', 'Externo', 'Pueblos originarios atacameños de la región de Antofagasta', 'Respeto a su cultura e identidad, gestión responsable del agua', 'Mínimo impacto ambiental en zona desértica, respeto al patrimonio', 'Medio', 'Medio', '14001', 'Convenio 169 OIT, Ley 19.253 (Ley Indígena)'),
('Servicio de Evaluación Ambiental (SEA)', 'Externo', 'Organismo público de evaluación de impacto ambiental', 'Cumplimiento de resoluciones de calificación ambiental', 'Operación dentro de los parámetros autorizados', 'Bajo', 'Alto', '14001', 'Ley 19.300, Resoluciones de Calificación Ambiental (RCA)'),
('Superintendencia del Medio Ambiente (SMA)', 'Externo', 'Fiscalizador ambiental del Estado', 'Cumplimiento normativa ambiental vigente', 'Operación sin infracciones ni contingencias ambientales', 'Bajo', 'Alto', '14001', 'DS 148 (RESA), Normas de emisión, Planes de cumplimiento'),
('Mutual de Seguridad ACHS', 'Externo', 'Organismo administrador de la Ley 16.744', 'Denuncia oportuna de accidentes, implementación de medidas preventivas', 'Reducción de tasas de accidentabilidad', 'Medio', 'Medio', '45001', 'Ley 16.744, DS N°67, Protocolos MINSAL'),
('Inspección del Trabajo', 'Externo', 'DT - Dirección del Trabajo', 'Cumplimiento Código del Trabajo y normativa laboral', 'Condiciones laborales adecuadas, RIOHS actualizado', 'Bajo', 'Alto', '9001,45001', 'Código del Trabajo, DS N°44, Ley 21.643 Ley Karin'),
('Proveedores de servicios', 'Externo', 'Empresas contratistas: aseo, seguridad privada, mantención', 'Pagos oportunos, contratos claros, buenas condiciones de trabajo', 'Relación comercial estable, especificaciones técnicas claras', 'Medio', 'Medio', '9001,45001', 'Protocolo de empresa contratista, Ley subcontratación (Ley 20.123)'),
('Codelco y sector minero', 'Externo', 'Principal actividad económica de Calama, fuente de clientes y proveedores', 'Servicios y comercio de calidad para sus trabajadores', 'Estándares de seguridad equivalentes al sector minero', 'Medio', 'Bajo', '45001', 'Normativas sectoriales de seguridad minera');

-- Análisis FODA del SGI Mall Calama

INSERT INTO sgi_foda (tipo, descripcion, norma_relacionada, prioridad) VALUES
-- FORTALEZAS
('F', 'Sistema de Gestión de Seguridad y Salud en el Trabajo ya implementado con módulos de inspecciones, accidentes, EPP y protocolos MINSAL', '45001', 'Alta'),
('F', 'Matriz IPER actualizada con identificación de peligros por sector del mall', '45001', 'Alta'),
('F', 'RIOHS y Sistema Documental SST con 9 carpetas y 57 documentos gestionados digitalmente', '45001', 'Alta'),
('F', 'CPHS activo con integrantes de empresa y trabajadores debidamente constituido', '45001', 'Media'),
('F', 'Personal capacitado en protocolos MINSAL: TMERT, UV, PREXOR, MMC y CEAL', '45001', 'Media'),
('F', 'Ubicación estratégica como único mall de la ciudad de Calama con alta afluencia de público minero', '9001', 'Alta'),
-- OPORTUNIDADES
('O', 'Crecimiento económico sostenido de la región de Antofagasta impulsado por la minería del litio y el cobre', '9001', 'Alta'),
('O', 'Demanda creciente de certificaciones ISO en el sector servicios del norte de Chile', '9001', 'Media'),
('O', 'Posibilidad de liderar iniciativas de eficiencia hídrica en zona desértica con reconocimiento SMA', '14001', 'Alta'),
('O', 'Programas de reciclaje y gestión de residuos con municipio de Calama y comunidades locales', '14001', 'Media'),
('O', 'Estándares de SST del sector minero como referencia para elevar el nivel de la gestión preventiva', '45001', 'Media'),
('O', 'Posibilidad de implementar energías renovables (solar) dada la alta radiación solar del desierto de Atacama', '14001', 'Alta'),
-- DEBILIDADES
('D', 'Alta rotación de personal en puestos operativos afecta la continuidad de la cultura de seguridad', '45001', 'Alta'),
('D', 'Gestión de contratistas y empresas de servicios aún no formalizada bajo estándar ISO 45001 cláusula 8.1.4', '45001', 'Alta'),
('D', 'Ausencia de sistema formal de gestión de calidad del servicio y medición de satisfacción de arrendatarios', '9001', 'Media'),
('D', 'Sin línea base de indicadores ambientales: consumo de agua, energía y generación de residuos', '14001', 'Alta'),
('D', 'Matriz de requisitos legales ambientales no documentada formalmente', '14001', 'Media'),
-- AMENAZAS
('A', 'Escasez hídrica estructural en Calama puede generar restricciones operacionales y reputacionales', '14001', 'Alta'),
('A', 'Alta radiación UV y temperaturas extremas representan riesgos para trabajadores de patio y áreas exteriores', '45001', 'Alta'),
('A', 'Polvo fino del desierto (PM10) puede afectar la calidad del aire interior y la salud de trabajadores', '14001', 'Media'),
('A', 'Endurecimiento de normativa ambiental y laboral en Chile puede generar obligaciones adicionales', 'Todas', 'Media'),
('A', 'Sensibilidad social alta ante impactos ambientales en comunidades Lickan Antay de la región', '14001', 'Alta');
