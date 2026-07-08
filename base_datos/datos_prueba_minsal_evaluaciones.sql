-- Evaluaciones de prueba por protocolo
-- protocolo_id: 1=TMERT, 2=CEAL, 3=PREXOR, 4=MMC, 5=UV, 6=PLANESI

-- TMERT (id=1)
INSERT INTO minsal_evaluaciones (protocolo_id, trabajador_nombre, trabajador_rut, fecha_evaluacion, resultado, observaciones) VALUES
(1, 'María González López',  '12.345.678-9', '2025-06-10', 'Observado',  'Presenta dolor en muñeca derecha por movimientos repetitivos. Derivada a kinesiólogo.'),
(1, 'Rosa Fuentes Díaz',     '19.876.543-0', '2025-06-12', 'Apto',       'Sin hallazgos. Uso correcto de pausas activas.'),
(1, 'Carmen Ibáñez Parra',   '17.234.567-K', '2025-06-14', 'No apto',    'Tendinitis bilateral. Restricción de carga por 30 días. Control médico pendiente.'),

-- CEAL (id=2)
(2, 'Pedro Martínez Rojas',  '15.678.901-2', '2024-08-20', 'Apto',       'Puntuación global dentro del rango aceptable. Sin dimensiones críticas.'),
(2, 'Ana Soto Vargas',       '18.234.567-3', '2024-08-21', 'Observado',  'Dimensión "Exigencias psicológicas" en nivel medio-alto. Seguimiento semestral.'),
(2, 'Carlos Díaz Fuentes',   '14.567.890-4', '2024-08-22', 'No apto',    'Alto nivel de distrés en dimensión de apoyo social. Derivado a programa de asistencia.'),

-- PREXOR (id=3)
(3, 'Roberto Silva Mora',    '16.123.456-6', '2025-11-05', 'Apto',       'Audiometría dentro de rangos normales. Sin pérdida auditiva inducida.'),
(3, 'Jorge Espinoza Vera',   '14.890.123-7', '2025-11-05', 'Observado',  'Leve caída en frecuencia 4000 Hz oído derecho. Control en 6 meses.'),

-- MMC (id=4)
(4, 'Luis Morales Castro',   '16.543.210-8', '2026-01-15', 'Apto',       'Manejo de cargas dentro de límites. Técnica correcta verificada.'),
(4, 'Pedro Martínez Rojas',  '15.678.901-2', '2026-01-15', 'Observado',  'Carga eventual de 28 kg registrada. Se instruye sobre límite legal de 25 kg.'),

-- UV (id=5)
(5, 'Carlos Díaz Fuentes',   '14.567.890-4', '2026-01-20', 'Apto',       'Uso correcto de protector solar y lentes UV verificado en andén de carga.'),
(5, 'Jorge Espinoza Vera',   '14.890.123-7', '2026-01-20', 'No apto',    'No portaba lentes UV ni protector solar en exterior. Se aplica medida disciplinaria.');
