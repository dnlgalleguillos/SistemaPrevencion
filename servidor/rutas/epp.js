const express = require('express');
const router = express.Router();
const {
  obtenerInventario,
  crearInventario,
  actualizarInventario,
  obtenerEntregas,
  crearEntrega,
  obtenerResumen,
} = require('../controladores/eppController');

router.get('/inventario', obtenerInventario);
router.post('/inventario', crearInventario);
router.put('/inventario/:id', actualizarInventario);
router.get('/entregas', obtenerEntregas);
router.post('/entregas', crearEntrega);
router.get('/resumen', obtenerResumen);

module.exports = router;
