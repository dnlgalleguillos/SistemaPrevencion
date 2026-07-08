const express = require('express');
const {
  obtenerDashboard, obtenerCapacitaciones, obtenerCapacitacion,
  crearCapacitacion, actualizarCapacitacion, eliminarCapacitacion,
  obtenerAsistencia, guardarAsistencia,
  obtenerEvaluaciones, guardarEvaluaciones,
  obtenerParticipantes, crearParticipante, actualizarParticipante, eliminarParticipante,
  obtenerPlanAnual,
} = require('../controladores/capacitacionesController');

const router = express.Router();

// Rutas con prefijo fijo primero (antes de /:id para evitar conflictos)
router.get('/dashboard', obtenerDashboard);
router.get('/plan/:anio', obtenerPlanAnual);
router.get('/participantes', obtenerParticipantes);
router.post('/participantes', crearParticipante);
router.put('/participantes/:id', actualizarParticipante);
router.delete('/participantes/:id', eliminarParticipante);

// CRUD capacitaciones
router.get('/', obtenerCapacitaciones);
router.post('/', crearCapacitacion);
router.get('/:id', obtenerCapacitacion);
router.put('/:id', actualizarCapacitacion);
router.delete('/:id', eliminarCapacitacion);

// Sub-recursos
router.get('/:id/asistencia', obtenerAsistencia);
router.post('/:id/asistencia', guardarAsistencia);
router.get('/:id/evaluaciones', obtenerEvaluaciones);
router.post('/:id/evaluaciones', guardarEvaluaciones);

module.exports = router;
