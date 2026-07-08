const express = require('express');
const {
  obtenerMatrices,
  obtenerMatriz,
  crearMatriz,
  actualizarMatriz,
  eliminarMatriz,
  actualizarPeligro,
  obtenerPeligrosCriticos,
  obtenerResumenDashboard,
  generarConIA,
} = require('../controladores/matrizIperController');

const router = express.Router();

// Matrices
router.get('/', obtenerMatrices);
router.post('/', crearMatriz);
router.post('/generar-ia', generarConIA);
router.get('/dashboard/resumen', obtenerResumenDashboard);
router.get('/:id', obtenerMatriz);
router.put('/:id', actualizarMatriz);
router.delete('/:id', eliminarMatriz);

module.exports = router;
