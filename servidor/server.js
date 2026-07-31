// ============================================================
// Servidor Express - Módulo de Inspecciones de Seguridad
// Gestión de Seguridad
// ============================================================

// Carga variables de entorno desde .env (Node 22 nativo — no requiere dotenv)
try { process.loadEnvFile(); } catch { /* .env opcional */ }

const express = require('express');
const cors = require('cors');
const path = require('path');

const { inicializarBaseDeDatos } = require('./config/db');

// Inicializa el esquema y los datos de prueba antes de levantar el servidor
inicializarBaseDeDatos();

const inspeccionesRoutes = require('./rutas/inspecciones.routes');
const hallazgosRoutes = require('./rutas/hallazgos.routes');
const dashboardRoutes = require('./rutas/dashboard.routes');
const constantesRoutes = require('./rutas/constantes.routes');
const accidentesRoutes = require('./rutas/accidentes');
const eppRoutes = require('./rutas/epp');
const minsalRoutes = require('./rutas/minsal');
const { riohsRouter, sstRouter } = require('./rutas/riohs');
const matrizIperRoutes = require('./rutas/matrizIper');
const peligrosIperRoutes = require('./rutas/peligrosIper');
const cphsRoutes = require('./rutas/cphs');
const capacitacionesRoutes = require('./rutas/capacitaciones');
const sgiRoutes = require('./rutas/sgi');
const procedimientosRoutes = require('./rutas/procedimientos');
const { manejadorErrores } = require('./middleware/manejadorErrores');

const app = express();
const PUERTO = process.env.PUERTO || 4000;

app.use(cors());
app.use(express.json({ limit: '10mb' })); // limite alto por la firma en base64
app.use(express.urlencoded({ extended: true }));

// Sirve las fotos subidas de forma pública (hallazgos y evidencias de cierre)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Rutas de la API
app.use('/api/inspecciones', inspeccionesRoutes);
app.use('/api/hallazgos', hallazgosRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/constantes', constantesRoutes);
app.use('/api/accidentes', accidentesRoutes);
app.use('/api/epp', eppRoutes);
app.use('/api/minsal', minsalRoutes);
app.use('/api/riohs', riohsRouter);
app.use('/api/sst', sstRouter);
app.use('/api/matriz-iper', matrizIperRoutes);
app.use('/api/peligros-iper', peligrosIperRoutes);
app.use('/api/cphs', cphsRoutes);
app.use('/api/capacitaciones', capacitacionesRoutes);
app.use('/api/sgi', sgiRoutes);
app.use('/api/procedimientos', procedimientosRoutes);

app.get('/api/salud', (req, res) => res.json({ ok: true, mensaje: 'Servidor de inspecciones operativo.' }));

app.use(manejadorErrores);

app.listen(PUERTO, () => {
  console.log(`✓ Servidor de Inspecciones de Seguridad escuchando en http://localhost:${PUERTO}`);
});
