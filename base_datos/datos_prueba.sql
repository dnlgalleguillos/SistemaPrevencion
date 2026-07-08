-- ============================================================
-- DATOS DE PRUEBA
-- Módulo de Inspecciones de Seguridad - Gestión de Seguridad
-- Se cargan automáticamente al iniciar el servidor si las
-- tablas están vacías (ver servidor/config/db.js)
-- ============================================================

-- -------------------------------------------------------------
-- INSPECCIONES DEL MES ACTUAL (finalizadas, en distintos sectores)
-- -------------------------------------------------------------
INSERT INTO inspecciones (id, fecha, hora, sector, tipo, inspector_nombre, observaciones, estado)
VALUES
  (1, '2026-06-05', '09:30', 'Bodega y andén de carga', 'planeada', 'Carla Muñoz',
   'Se revisó el orden de pallets y señalización de pasillos. Se detectan condiciones a corregir.', 'finalizada'),
  (2, '2026-06-12', '11:00', 'Sala de venta', 'no_planeada', 'Jorge Pizarro',
   'Recorrido por denuncia de cliente respecto a piso resbaladizo en sector calzado.', 'finalizada'),
  (3, '2026-06-18', '15:45', 'Sala de máquinas y tableros eléctricos', 'seguimiento', 'Carla Muñoz',
   'Seguimiento a hallazgo eléctrico crítico reportado por mantenimiento.', 'finalizada');

-- -------------------------------------------------------------
-- INSPECCIÓN EN BORRADOR (para probar edición de borradores)
-- -------------------------------------------------------------
INSERT INTO inspecciones (id, fecha, hora, sector, tipo, inspector_nombre, observaciones, estado)
VALUES
  (4, '2026-06-23', '10:15', 'Baños y camarines', 'no_planeada', 'Daniel Galleguillos',
   NULL, 'borrador');

-- -------------------------------------------------------------
-- INSPECCIONES PROGRAMADAS (próximos días, para el dashboard)
-- Fechas relativas a la fecha de seeding: ajustar si se resetea la BD
-- -------------------------------------------------------------
INSERT INTO inspecciones (id, fecha, hora, sector, tipo, inspector_nombre, observaciones, estado)
VALUES
  (5,  date('now', 'localtime', '+1 days'),  '09:00', 'Cajas y atención al cliente',          'planeada', 'Jorge Pizarro',       NULL, 'programada'),
  (6,  date('now', 'localtime', '+2 days'),  '14:00', 'Escaleras mecánicas',                  'planeada', 'Carla Muñoz',         NULL, 'programada'),
  (7,  date('now', 'localtime', '+4 days'),  '09:30', 'Estacionamiento y accesos',            'planeada', 'Daniel Galleguillos', NULL, 'programada'),
  (8,  date('now', 'localtime', '+3 days'),  '10:00', 'Bodega y andén de carga',              'planeada', 'Daniel Galleguillos', NULL, 'programada'),
  (9,  date('now', 'localtime', '+5 days'),  '15:30', 'Zona de residuos y compactadora',      'planeada', 'Carla Muñoz',         NULL, 'programada'),
  (10, date('now', 'localtime', '+10 days'), '11:00', 'Patio de comidas y food court',        'planeada', 'Jorge Pizarro',       NULL, 'programada');

-- -------------------------------------------------------------
-- HALLAZGOS (8 en total, distintos niveles y estados)
-- 2 vencidos sin cerrar: H6 y H7 (plazo_correccion ya pasado)
-- 1 crítico abierto: H5
-- -------------------------------------------------------------

-- Nota: el created_at se fija explícitamente con la fecha/hora real de cada
-- inspección (en vez de usar el valor por defecto "now") para que el cálculo
-- de "días transcurridos" en el dashboard sea realista con datos de prueba.

-- H1: crítico, de la inspección 1, CERRADO a tiempo
INSERT INTO hallazgos
  (id, inspeccion_id, descripcion, nivel_riesgo, foto_path, area_responsable,
   responsable_nombre, plazo_correccion, normativa, estado, accion_correctiva,
   foto_cierre_path, fecha_cierre, created_at)
VALUES
  (1, 1, 'Racks de bodega sobrecargados con riesgo de volcamiento sobre pasillo de circulación.',
   'critico', '/uploads/hallazgos/h1.jpg', 'Bodega', 'Pedro Soto', '2026-06-08', 'DS 594',
   'cerrado', 'Se redistribuyó la carga y se reforzaron los anclajes del rack.',
   '/uploads/cierres/c1.jpg', '2026-06-07', '2026-06-05 09:45:00');

-- H2: importante, de la inspección 1, CERRADO a tiempo
INSERT INTO hallazgos
  (id, inspeccion_id, descripcion, nivel_riesgo, foto_path, area_responsable,
   responsable_nombre, plazo_correccion, normativa, estado, accion_correctiva,
   foto_cierre_path, fecha_cierre, created_at)
VALUES
  (2, 1, 'Extintor del andén de carga fuera de su soporte y sin señalización visible.',
   'importante', '/uploads/hallazgos/h2.jpg', 'Bodega', 'Pedro Soto', '2026-06-10', 'DS 44',
   'cerrado', 'Se reinstaló el extintor en su soporte y se repuso la señalética.',
   '/uploads/cierres/c2.jpg', '2026-06-09', '2026-06-05 09:50:00');

-- H8: menor, de la inspección 1, CERRADO a tiempo
INSERT INTO hallazgos
  (id, inspeccion_id, descripcion, nivel_riesgo, foto_path, area_responsable,
   responsable_nombre, plazo_correccion, normativa, estado, accion_correctiva,
   foto_cierre_path, fecha_cierre, created_at)
VALUES
  (8, 1, 'Pallet de madera astillado en zona de tránsito peatonal.',
   'menor', '/uploads/hallazgos/h8.jpg', 'Bodega', 'Pedro Soto', '2026-06-09', 'DS 44',
   'cerrado', 'Se retiró y reemplazó el pallet dañado.',
   '/uploads/cierres/c8.jpg', '2026-06-08', '2026-06-05 09:55:00');

-- H3: menor, de la inspección 2, ABIERTO (dentro de plazo)
INSERT INTO hallazgos
  (id, inspeccion_id, descripcion, nivel_riesgo, foto_path, area_responsable,
   responsable_nombre, plazo_correccion, normativa, estado, created_at)
VALUES
  (3, 2, 'Falta cinta antideslizante en escalón de acceso a probadores.',
   'menor', '/uploads/hallazgos/h3.jpg', 'Sala de Venta', 'Marcela Rojas', '2026-06-30',
   'Reglamento interno', 'abierto', '2026-06-12 11:15:00');

-- H4: importante, de la inspección 2, EN PROCESO (vence en menos de 3 días)
INSERT INTO hallazgos
  (id, inspeccion_id, descripcion, nivel_riesgo, foto_path, area_responsable,
   responsable_nombre, plazo_correccion, normativa, estado, created_at)
VALUES
  (4, 2, 'Piso de sector calzado resbaladizo por filtración de agua desde climatización.',
   'importante', '/uploads/hallazgos/h4.jpg', 'Mantenimiento', 'Luis Fernández', '2026-06-25',
   'DS 44', 'en_proceso', '2026-06-12 11:20:00');

-- H5: CRÍTICO, de la inspección 3, ABIERTO (hallazgo crítico abierto requerido)
INSERT INTO hallazgos
  (id, inspeccion_id, descripcion, nivel_riesgo, foto_path, area_responsable,
   responsable_nombre, plazo_correccion, normativa, estado, created_at)
VALUES
  (5, 3, 'Tablero eléctrico general sin tapa protectora, con bornes energizados expuestos.',
   'critico', '/uploads/hallazgos/h5.jpg', 'Mantenimiento Eléctrico', 'Luis Fernández', '2026-06-24',
   'DS 594', 'abierto', '2026-06-18 16:00:00');

-- H6: importante, de la inspección 3, ABIERTO y VENCIDO
INSERT INTO hallazgos
  (id, inspeccion_id, descripcion, nivel_riesgo, foto_path, area_responsable,
   responsable_nombre, plazo_correccion, normativa, estado, created_at)
VALUES
  (6, 3, 'Sala de máquinas con ventilación insuficiente y temperatura elevada.',
   'importante', '/uploads/hallazgos/h6.jpg', 'Mantenimiento', 'Luis Fernández', '2026-06-15',
   'DS 76', 'abierto', '2026-06-18 16:05:00');

-- H7: menor, de la inspección 2, EN PROCESO y VENCIDO
INSERT INTO hallazgos
  (id, inspeccion_id, descripcion, nivel_riesgo, foto_path, area_responsable,
   responsable_nombre, plazo_correccion, normativa, estado, created_at)
VALUES
  (7, 2, 'Carro de supermercado obstruyendo vía de evacuación cerca de cajas.',
   'menor', '/uploads/hallazgos/h7.jpg', 'Sala de Venta', 'Marcela Rojas', '2026-06-18',
   'Ley 16.744', 'en_proceso', '2026-06-12 11:25:00');
