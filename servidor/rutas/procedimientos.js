const express = require('express');
const { subirDocumento } = require('../middleware/uploadProcedimientos.middleware');
const {
  obtenerCarpetas,
  crearCarpeta,
  eliminarCarpeta,
  obtenerProcedimientos,
  crearProcedimiento,
  actualizarProcedimiento,
  eliminarProcedimiento,
  obtenerResumenProcedimientos,
  subirArchivoProcedimiento,
  eliminarArchivoProcedimiento,
  obtenerHistorialProcedimiento,
  generarProcedimientoIA,
} = require('../controladores/procedimientosController');

const router = express.Router();

router.get('/carpetas', obtenerCarpetas);
router.post('/carpetas', crearCarpeta);
router.delete('/carpetas/:id', eliminarCarpeta);

router.get('/resumen', obtenerResumenProcedimientos);
router.post('/generar-ia', generarProcedimientoIA);

router.get('/', obtenerProcedimientos);
router.post('/', crearProcedimiento);
router.put('/:id', actualizarProcedimiento);
router.delete('/:id', eliminarProcedimiento);

router.post('/:id/archivo', subirDocumento.single('archivo'), subirArchivoProcedimiento);
router.delete('/:id/archivo/:archivoId', eliminarArchivoProcedimiento);
router.get('/:id/historial', obtenerHistorialProcedimiento);

module.exports = router;
