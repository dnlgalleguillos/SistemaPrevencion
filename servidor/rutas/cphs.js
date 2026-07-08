const express = require('express');
const {
  obtenerIntegrantes, crearIntegrante, actualizarIntegrante, eliminarIntegrante,
  obtenerActas, obtenerActa, crearActa, actualizarActa, eliminarActa,
  obtenerAcuerdos, actualizarAcuerdo, obtenerResumenAcuerdos,
  obtenerDashboardResumen,
  obtenerPrograma, crearActividad, actualizarActividad,
} = require('../controladores/cphsController');

const router = express.Router();

router.get('/dashboard/resumen', obtenerDashboardResumen);

router.get('/integrantes', obtenerIntegrantes);
router.post('/integrantes', crearIntegrante);
router.put('/integrantes/:id', actualizarIntegrante);
router.delete('/integrantes/:id', eliminarIntegrante);

router.get('/actas', obtenerActas);
router.post('/actas', crearActa);
router.get('/actas/:id', obtenerActa);
router.put('/actas/:id', actualizarActa);
router.delete('/actas/:id', eliminarActa);

router.get('/acuerdos', obtenerAcuerdos);
router.get('/acuerdos/resumen', obtenerResumenAcuerdos);
router.put('/acuerdos/:id', actualizarAcuerdo);

router.get('/programa/:anio', obtenerPrograma);
router.post('/programa', crearActividad);
router.put('/programa/:id', actualizarActividad);

module.exports = router;
