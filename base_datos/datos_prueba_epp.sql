-- Datos de prueba EPP Inventario
INSERT INTO epp_inventario (tipo, descripcion, stock, talla, fecha_vencimiento, es_obligatorio_calama, nota) VALUES
('Casco de seguridad',              'Casco tipo II con suspensión',                    10, 'Única',   '2027-01', 0, NULL),
('Zapatos de seguridad (hombre)',   'Punta de acero, suela antideslizante',             8, '38-44',   '2026-12', 0, NULL),
('Zapatos de seguridad (mujer)',    'Punta de acero, diseño femenino',                  6, '35-39',   '2026-12', 0, NULL),
('Guantes de nitrilo',             'Resistentes a químicos, alta sensibilidad',        50, 'S/M/L',   '2026-08', 0, NULL),
('Lentes de seguridad',            'Policarbonato antirayadura',                       15, 'Única',   '2027-06', 0, NULL),
('Protector solar FPS 50+',        'Protección UVA/UVB, resistente al agua',           20, '200ml',   '2026-09', 1, 'Obligatorio Calama - UV extremo (Ley 20.096)'),
('Lentes UV categoría 3',          'Filtro UV 400, para exterior',                     12, 'Única',   '2027-03', 1, 'Obligatorio exterior Calama'),
('Chaleco reflectante',            'Alta visibilidad, clase 2',                         8, 'M/L/XL',  'N/A',     0, NULL),
('Mascarilla desechable KN95',     'Filtración ≥ 95%, con válvula',                   100, 'Única',   '2026-11', 0, NULL),
('Arnés de seguridad',             'Cuerpo completo, anilla dorsal y pectoral',         3, 'Única',   '2026-10', 0, 'Próximo a vencer - revisar antes de uso'),
('Tapones auditivos',              'Desechables, NRR 33 dB',                           60, 'Única',   '2027-01', 0, NULL),
('Faja lumbar',                    'Soporte lumbar ergonómico con velcro',              5, 'M/L',     'N/A',     0, NULL);

-- Datos de prueba EPP Entregas
INSERT INTO epp_entregas (trabajador_nombre, trabajador_rut, trabajador_cargo, epp_tipo, talla, cantidad, fecha_entrega, fecha_proxima_revision, estado) VALUES
('María González López',   '12.345.678-9', 'Cajera',       'Guantes de nitrilo',      'S',   2, '2026-01-15', '2026-07-15', 'vigente'),
('Pedro Martínez Rojas',   '15.678.901-2', 'Bodeguero',    'Casco de seguridad',       'Única',1, '2026-02-01', '2027-02-01', 'vigente'),
('Ana Soto Vargas',        '18.234.567-3', 'Cajera',       'Protector solar FPS 50+',  '200ml',1,'2026-03-10', '2026-09-10', 'vigente'),
('Carlos Díaz Fuentes',    '14.567.890-4', 'Reponedor',    'Lentes UV categoría 3',    'Única',1, '2026-01-20', '2027-01-20', 'vigente'),
('Lucía Pérez Núñez',      '17.890.123-5', 'Supervisora',  'Arnés de seguridad',       'Única',1, '2025-10-01', '2026-04-01', 'vencido'),
('Roberto Silva Mora',     '16.123.456-6', 'Bodeguero',    'Tapones auditivos',        'Única',2, '2026-05-05', '2026-11-05', 'vigente');
