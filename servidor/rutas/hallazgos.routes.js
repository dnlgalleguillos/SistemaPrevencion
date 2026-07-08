// ============================================================
// Rutas: Hallazgos
// ============================================================
const express = require('express');
const router = express.Router();
const hallazgosController = require('../controladores/hallazgos.controller');
const { subirFoto } = require('../middleware/upload.middleware');

router.get('/utilidades/responsables', hallazgosController.listarResponsables);

router.get('/', hallazgosController.listar);
router.get('/:id', hallazgosController.obtenerPorId);
router.put('/:id', subirFoto.single('foto'), hallazgosController.actualizar);
router.put('/:id/cerrar', subirFoto.single('foto'), hallazgosController.cerrar);
router.delete('/:id', hallazgosController.eliminar);

module.exports = router;
