// ============================================================
// Rutas: Accidentes e Incidentes (Módulo 2)
// ============================================================
const express = require('express');
const router = express.Router();
const accidentesController = require('../controladores/accidentesController');
const { subirFotosAccidente } = require('../middleware/uploadAccidentes.middleware');

// Rutas literales primero, para que no choquen con los parámetros dinámicos (:id)
router.get('/dashboard/resumen', accidentesController.obtenerResumenDashboard);
router.get('/estadisticas/ds67', accidentesController.obtenerEstadisticasDS67);
router.put('/acciones/:accionId', accidentesController.actualizarAccion);
router.delete('/acciones/:accionId', accidentesController.eliminarAccion);

router.get('/', accidentesController.listar);
router.post('/', subirFotosAccidente.array('fotos', 4), accidentesController.crear);
router.get('/:id', accidentesController.obtenerPorId);
router.put('/:id', subirFotosAccidente.array('fotos', 4), accidentesController.actualizar);
router.delete('/:id', accidentesController.eliminar);

router.get('/:id/investigacion', accidentesController.obtenerInvestigacion);
router.put('/:id/investigacion', accidentesController.guardarInvestigacion);

router.get('/:id/acciones', accidentesController.listarAcciones);
router.post('/:id/acciones', accidentesController.crearAccion);

module.exports = router;
