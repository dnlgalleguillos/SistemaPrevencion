-- ============================================================
-- Datos iniciales: Procedimientos de Trabajo Seguro (PTS)
-- Empresa Retail Calama
-- ============================================================

INSERT INTO procedimientos_carpetas (numero, nombre, color) VALUES
(1, 'Trabajo en Altura', '#ef4444'),
(2, 'Trabajo Eléctrico / Bloqueo y Etiquetado (LOTO)', '#f59e0b'),
(3, 'Manejo Manual de Carga', '#22c55e'),
(4, 'Espacios Confinados', '#6366f1'),
(5, 'Uso de Maquinaria y Herramientas', '#0ea5e9');

INSERT INTO procedimientos (carpeta_id, nombre, disponible) VALUES
(1, 'PTS-01 Trabajo en altura con arnés de seguridad', 0),
(1, 'PTS-02 Uso de escalas y andamios', 0),
(2, 'PTS-03 Bloqueo y etiquetado de energías peligrosas (LOTO)', 0),
(3, 'PTS-04 Levantamiento manual de cargas', 0),
(4, 'PTS-05 Ingreso y trabajo en espacios confinados', 0),
(5, 'PTS-06 Uso de esmeril angular', 0),
(5, 'PTS-07 Operación de montacargas', 0);
