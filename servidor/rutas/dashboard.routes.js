// ============================================================
// Rutas: Dashboard
// ============================================================
const express = require('express');
const router = express.Router();
const dashboardController = require('../controladores/dashboard.controller');

router.get('/resumen', dashboardController.obtenerResumen);
router.get('/alertas', dashboardController.obtenerAlertas);
router.get('/tendencia', dashboardController.obtenerTendencia);

module.exports = router;
