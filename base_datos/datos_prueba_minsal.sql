-- Datos de prueba Protocolos MINSAL
INSERT INTO minsal_protocolos (codigo, nombre, estado, ultima_aplicacion, proxima_aplicacion, trabajadores_expuestos, observaciones) VALUES
('TMERT',   'Trastornos Musculoesqueléticos de Extremidades Superiores', 'activo',      '2025-06-01', '2026-06-01', 'Cajeras, Reponedores',          'Evalúa movimientos repetitivos, posturas forzadas y tiempo de exposición.'),
('CEAL',    'Riesgos Psicosociales - Cuestionario CEAL-SM/SUSESO',       'pendiente',   '2024-08-01', '2026-08-01', 'Toda la dotación',              'Aplicación obligatoria cada 2 años. Evalúa dimensiones psicosociales del trabajo.'),
('PREXOR',  'Exposición Ocupacional a Ruido',                            'activo',      '2025-11-01', '2026-11-01', 'Bodegueros',                    'Evaluación audiométrica anual para expuestos sobre 85 dB.'),
('MMC',     'Manejo Manual de Cargas - Ley 20.949',                      'activo',      '2026-01-01', NULL,          'Bodegueros, Reponedores',       'Límites: 25 kg hombres, 20 kg mujeres y menores. Prohibido en embarazo.'),
('UV',      'Radiación UV - Ley 20.096',                                 'activo',      '2026-01-01', NULL,          'Andén de carga, Estacionamiento','Calama presenta índice UV extremo (12+). Obligatorio protector solar, lentes y ropa de protección.'),
('PLANESI', 'Plan Nacional del Silicio',                                  'condicional', NULL,          NULL,          'Mantención, Obras civiles',     'Activar cuando hay obras o trabajos de mantención mayor dentro de la tienda.');
