const express = require('express');
const router = express.Router();
const {
  obtenerProtocolos,
  actualizarProtocolo,
  obtenerEvaluaciones,
  crearEvaluacion,
} = require('../controladores/minsalController');

router.get('/protocolos', obtenerProtocolos);
router.put('/protocolos/:id', actualizarProtocolo);
router.get('/evaluaciones', obtenerEvaluaciones);
router.post('/evaluaciones', crearEvaluacion);

module.exports = router;
