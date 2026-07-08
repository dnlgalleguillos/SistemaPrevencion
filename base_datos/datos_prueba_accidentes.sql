-- ============================================================
-- DATOS DE PRUEBA — MÓDULO 2: Gestión de Accidentes e Incidentes
-- Gestión de Seguridad
-- Se cargan automáticamente al iniciar el servidor solo si la
-- tabla "accidentes" está vacía (ver servidor/config/db.js).
-- Independiente de los datos de prueba de Inspecciones.
-- ============================================================

-- -------------------------------------------------------------
-- EVENTOS DEL MES ACTUAL (junio 2026): 3 accidentes, 2 incidentes,
-- 1 casi accidente, en distintos sectores
-- -------------------------------------------------------------

-- A1: accidente CON investigación completada (5 porqués + causa raíz)
INSERT INTO accidentes
  (id, fecha, hora, tipo_evento, trabajador_nombre, trabajador_rut, trabajador_cargo,
   es_contratista, empresa_contratista, sector_ocurrencia, descripcion_hecho, testigos,
   atencion_medica, dias_perdidos, derivacion_mutualidad, mutualidad_nombre, estado, created_at)
VALUES
  (1, '2026-06-03', '10:20', 'accidente', 'Pedro Soto Álvarez', '12.345.678-9', 'Bodeguero',
   0, NULL, 'Bodega y andén de carga',
   'Al descender de una escalera tipo tijeral con material en brazos, el trabajador perdió el equilibrio y cayó desde el segundo peldaño, golpeando su tobillo derecho contra el piso.',
   'Marcela Rojas (compañera de turno)', 'Atención en mutualidad, esguince de tobillo grado II, reposo médico.',
   3, 1, 'Asociación Chilena de Seguridad (ACHS)', 'investigado', '2026-06-03 10:35:00');

-- A2: accidente sin investigar aún
INSERT INTO accidentes
  (id, fecha, hora, tipo_evento, trabajador_nombre, trabajador_rut, trabajador_cargo,
   es_contratista, empresa_contratista, sector_ocurrencia, descripcion_hecho, testigos,
   atencion_medica, dias_perdidos, derivacion_mutualidad, mutualidad_nombre, estado, created_at)
VALUES
  (2, '2026-06-10', '16:40', 'accidente', 'Marcela Rojas Tapia', '15.234.567-2', 'Vendedora sala de venta',
   0, NULL, 'Sala de venta',
   'La trabajadora se cortó con un cúter al abrir cajas de mercadería nueva, sufriendo una herida superficial en el dedo índice de la mano izquierda.',
   'Jorge Pizarro (jefe de sala)', 'Atención en posta de mutualidad, sutura menor, alta el mismo día.',
   1, 1, 'Mutual de Seguridad CChC', 'abierto', '2026-06-10 16:55:00');

-- A3: accidente de trabajador contratista, CON acciones correctivas abiertas
INSERT INTO accidentes
  (id, fecha, hora, tipo_evento, trabajador_nombre, trabajador_rut, trabajador_cargo,
   es_contratista, empresa_contratista, sector_ocurrencia, descripcion_hecho, testigos,
   atencion_medica, dias_perdidos, derivacion_mutualidad, mutualidad_nombre, estado, created_at)
VALUES
  (3, '2026-06-15', '09:10', 'accidente', 'Luis Fernández Cea', '17.890.123-4', 'Técnico eléctrico',
   1, 'Transportes y Servicios XYZ Ltda.', 'Estacionamiento y accesos',
   'Mientras maniobraba un vehículo de carga en reversa, el trabajador contratista resbaló en una superficie con aceite derramado y cayó al suelo, golpeándose la espalda baja.',
   'Carla Muñoz (inspectora en terreno)', 'Evaluado en el lugar, sin lesión aparente, se recomendó control preventivo en mutualidad.',
   0, 0, NULL, 'abierto', '2026-06-15 09:25:00');

-- A4: incidente peligroso
INSERT INTO accidentes
  (id, fecha, hora, tipo_evento, trabajador_nombre, trabajador_rut, trabajador_cargo,
   es_contratista, empresa_contratista, sector_ocurrencia, descripcion_hecho, testigos,
   atencion_medica, dias_perdidos, estado, created_at)
VALUES
  (4, '2026-06-08', '14:05', 'incidente', 'Luis Fernández Cea', '17.890.123-4', 'Técnico eléctrico',
   0, NULL, 'Sala de máquinas y tableros eléctricos',
   'Al abrir un tablero eléctrico para mantención se observó arco eléctrico breve por humedad acumulada, sin contacto directo con el trabajador.',
   'Daniel Galleguillos (prevencionista)', 'No requirió atención médica.', 0, 'abierto', '2026-06-08 14:15:00');

-- A5: incidente peligroso
INSERT INTO accidentes
  (id, fecha, hora, tipo_evento, trabajador_nombre, trabajador_rut, trabajador_cargo,
   es_contratista, empresa_contratista, sector_ocurrencia, descripcion_hecho, testigos,
   atencion_medica, dias_perdidos, estado, created_at)
VALUES
  (5, '2026-06-19', '11:50', 'incidente', 'Jorge Pizarro Vidal', '14.567.890-1', 'Jefe de sala',
   0, NULL, 'Escaleras mecánicas',
   'La escalera mecánica se detuvo abruptamente por activación del sensor de seguridad mientras transitaban clientes, sin caídas registradas.',
   'Guardias de seguridad turno mañana', 'No requirió atención médica.', 0, 'abierto', '2026-06-19 12:00:00');

-- A6: casi accidente
INSERT INTO accidentes
  (id, fecha, hora, tipo_evento, trabajador_nombre, trabajador_rut, trabajador_cargo,
   es_contratista, empresa_contratista, sector_ocurrencia, descripcion_hecho, testigos,
   atencion_medica, dias_perdidos, estado, created_at)
VALUES
  (6, '2026-06-21', '08:30', 'casi_accidente', 'Carla Muñoz Ibáñez', '16.111.222-3', 'Prevencionista',
   0, NULL, 'Zona de residuos y compactadora',
   'Se detectó que la compactadora de residuos pudo activarse con la reja de seguridad abierta; se interrumpió la operación antes de que ingresara personal.',
   'Operario de turno', 'No aplica.', 0, 'abierto', '2026-06-21 08:40:00');

-- -------------------------------------------------------------
-- INVESTIGACIÓN COMPLETA (5 porqués) DEL EVENTO A1
-- -------------------------------------------------------------
INSERT INTO investigaciones
  (id, accidente_id, metodo, por_que_1, por_que_2, por_que_3, por_que_4, por_que_5,
   causa_raiz, plan_accion, created_at)
VALUES
  (1, 1, '5_porques',
   '¿Por qué se cayó el trabajador? Porque perdió el equilibrio al descender de la escalera con material en los brazos.',
   '¿Por qué bajaba con material en los brazos? Porque no utilizó un sistema de izaje o no solicitó ayuda para el traslado.',
   '¿Por qué no solicitó ayuda? Porque el procedimiento de uso de escaleras no exige liberar las manos antes de bajar.',
   '¿Por qué el procedimiento no lo exige? Porque no ha sido actualizado desde la última revisión del reglamento interno.',
   '¿Por qué no se ha actualizado? Porque no existe un responsable designado para revisar periódicamente los procedimientos de trabajo en altura menor.',
   'Falta de un procedimiento actualizado y de un responsable designado para la revisión periódica de trabajos con escaleras, lo que permitió una práctica insegura habitual.',
   'Actualizar el procedimiento de uso de escaleras exigiendo manos libres al subir/bajar y designar un responsable de revisión semestral.',
   '2026-06-04 09:00:00');

-- -------------------------------------------------------------
-- ACCIONES CORRECTIVAS ABIERTAS DEL EVENTO A3
-- -------------------------------------------------------------
INSERT INTO acciones_correctivas
  (id, accidente_id, descripcion, responsable, plazo, estado, created_at)
VALUES
  (1, 3, 'Instalar señalización antideslizante y bandejas de contención en zona de carga de aceites del estacionamiento.',
   'Luis Fernández', '2026-06-30', 'abierta', '2026-06-15 10:00:00'),
  (2, 3, 'Capacitar a empresas contratistas en procedimiento de limpieza inmediata de derrames antes de maniobrar vehículos.',
   'Carla Muñoz', '2026-06-20', 'en_proceso', '2026-06-15 10:05:00');

-- -------------------------------------------------------------
-- HISTÓRICO PARA EL GRÁFICO DE TENDENCIA (5 meses anteriores)
-- Eventos cerrados, con datos mínimos suficientes para agregación
-- por mes (no requieren investigación ni acciones correctivas)
-- -------------------------------------------------------------

-- Enero 2026: 1 accidente, 2 incidentes
INSERT INTO accidentes
  (id, fecha, hora, tipo_evento, trabajador_nombre, trabajador_rut, trabajador_cargo,
   es_contratista, sector_ocurrencia, descripcion_hecho, atencion_medica, dias_perdidos, estado, created_at)
VALUES
  (7, '2026-01-12', '10:00', 'accidente', 'Pedro Soto Álvarez', '12.345.678-9', 'Bodeguero',
   0, 'Bodega y andén de carga', 'Golpe en mano al manipular pallet.', 'Atención ambulatoria.', 1, 'cerrado', '2026-01-12 10:10:00'),
  (8, '2026-01-15', '09:30', 'incidente', 'Jorge Pizarro Vidal', '14.567.890-1', 'Jefe de sala',
   0, 'Sala de venta', 'Estante a punto de volcar por sobrecarga, sin caída.', 'No requirió.', 0, 'cerrado', '2026-01-15 09:40:00'),
  (9, '2026-01-22', '13:15', 'incidente', 'Marcela Rojas Tapia', '15.234.567-2', 'Vendedora sala de venta',
   0, 'Cajas y atención al cliente', 'Cable suelto en piso cerca de caja, riesgo de tropiezo detectado a tiempo.', 'No requirió.', 0, 'cerrado', '2026-01-22 13:25:00');

-- Febrero 2026: 2 accidentes, 1 incidente
INSERT INTO accidentes
  (id, fecha, hora, tipo_evento, trabajador_nombre, trabajador_rut, trabajador_cargo,
   es_contratista, sector_ocurrencia, descripcion_hecho, atencion_medica, dias_perdidos, estado, created_at)
VALUES
  (10, '2026-02-04', '11:20', 'accidente', 'Luis Fernández Cea', '17.890.123-4', 'Técnico eléctrico',
   0, 'Sala de máquinas y tableros eléctricos', 'Quemadura leve por contacto con superficie caliente.', 'Atención ambulatoria.', 2, 'cerrado', '2026-02-04 11:30:00'),
  (11, '2026-02-18', '08:45', 'accidente', 'Carla Muñoz Ibáñez', '16.111.222-3', 'Prevencionista',
   0, 'Estacionamiento y accesos', 'Torcedura de tobillo al pisar reja de alcantarillado mal asegurada.', 'Atención ambulatoria.', 4, 'cerrado', '2026-02-18 08:55:00'),
  (12, '2026-02-25', '15:50', 'incidente', 'Daniel Galleguillos', '18.222.333-5', 'Prevencionista de riesgos',
   0, 'Escaleras mecánicas', 'Detención automática de escalera mecánica por exceso de carga detectado por sensor.', 'No requirió.', 0, 'cerrado', '2026-02-25 16:00:00');

-- Marzo 2026: 1 accidente, 1 incidente
INSERT INTO accidentes
  (id, fecha, hora, tipo_evento, trabajador_nombre, trabajador_rut, trabajador_cargo,
   es_contratista, sector_ocurrencia, descripcion_hecho, atencion_medica, dias_perdidos, estado, created_at)
VALUES
  (13, '2026-03-09', '10:30', 'accidente', 'Marcela Rojas Tapia', '15.234.567-2', 'Vendedora sala de venta',
   0, 'Baños y camarines', 'Caída por piso húmedo recién trapeado sin señalización.', 'Atención ambulatoria.', 1, 'cerrado', '2026-03-09 10:40:00'),
  (14, '2026-03-20', '12:10', 'incidente', 'Pedro Soto Álvarez', '12.345.678-9', 'Bodeguero',
   0, 'Bodega y andén de carga', 'Caída de material desde rack sin impactar a personal.', 'No requirió.', 0, 'cerrado', '2026-03-20 12:20:00');

-- Abril 2026: 2 accidentes, 2 incidentes
INSERT INTO accidentes
  (id, fecha, hora, tipo_evento, trabajador_nombre, trabajador_rut, trabajador_cargo,
   es_contratista, sector_ocurrencia, descripcion_hecho, atencion_medica, dias_perdidos, estado, created_at)
VALUES
  (15, '2026-04-02', '09:15', 'accidente', 'Jorge Pizarro Vidal', '14.567.890-1', 'Jefe de sala',
   0, 'Sala de venta', 'Corte con esquina de estante metálico al reponer mercadería.', 'Atención ambulatoria.', 1, 'cerrado', '2026-04-02 09:25:00'),
  (16, '2026-04-11', '17:00', 'accidente', 'Luis Fernández Cea', '17.890.123-4', 'Técnico eléctrico',
   1, 'Sala de máquinas y tableros eléctricos', 'Descarga eléctrica leve al manipular tablero sin desenergizar previamente.', 'Atención en mutualidad.', 5, 'cerrado', '2026-04-11 17:10:00'),
  (17, '2026-04-17', '13:40', 'incidente', 'Carla Muñoz Ibáñez', '16.111.222-3', 'Prevencionista',
   0, 'Zona de residuos y compactadora', 'Activación accidental de compactadora sin personal expuesto.', 'No requirió.', 0, 'cerrado', '2026-04-17 13:50:00'),
  (18, '2026-04-28', '10:05', 'incidente', 'Marcela Rojas Tapia', '15.234.567-2', 'Vendedora sala de venta',
   0, 'Cajas y atención al cliente', 'Mueble de caja con riesgo de volcamiento por rueda quebrada, detectado antes de uso.', 'No requirió.', 0, 'cerrado', '2026-04-28 10:15:00');

-- Mayo 2026: 1 accidente, 1 incidente
INSERT INTO accidentes
  (id, fecha, hora, tipo_evento, trabajador_nombre, trabajador_rut, trabajador_cargo,
   es_contratista, sector_ocurrencia, descripcion_hecho, atencion_medica, dias_perdidos, estado, created_at)
VALUES
  (19, '2026-05-14', '11:00', 'accidente', 'Pedro Soto Álvarez', '12.345.678-9', 'Bodeguero',
   0, 'Bodega y andén de carga', 'Lumbalgia por manejo manual de carga sobre el peso recomendado.', 'Atención en mutualidad.', 3, 'cerrado', '2026-05-14 11:10:00'),
  (20, '2026-05-29', '16:20', 'incidente', 'Jorge Pizarro Vidal', '14.567.890-1', 'Jefe de sala',
   0, 'Estacionamiento y accesos', 'Barrera de acceso vehicular con falla de freno, detenida antes de causar daño.', 'No requirió.', 0, 'cerrado', '2026-05-29 16:30:00');
