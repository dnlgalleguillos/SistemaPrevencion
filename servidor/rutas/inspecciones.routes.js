// ============================================================
// Rutas: Inspecciones
// ============================================================
const express = require('express');
const router = express.Router();
const inspeccionesController = require('../controladores/inspecciones.controller');
const hallazgosController = require('../controladores/hallazgos.controller');
const { subirFoto } = require('../middleware/upload.middleware');

router.get('/utilidades/inspectores', inspeccionesController.listarInspectores);
router.get('/proximas', inspeccionesController.obtenerProximas);
router.get('/dashboard-resumen', inspeccionesController.obtenerDashboardResumen);

router.get('/', inspeccionesController.listar);
router.post('/', inspeccionesController.crear);
router.get('/:id', inspeccionesController.obtenerPorId);
router.put('/:id', inspeccionesController.actualizar);
router.delete('/:id', inspeccionesController.eliminar);

// Hallazgos anidados a una inspección (alta con foto adjunta)
router.post('/:inspeccionId/hallazgos', subirFoto.single('foto'), hallazgosController.crear);

module.exports = router;
