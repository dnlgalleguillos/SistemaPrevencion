const express = require('express');
const {
  obtenerContexto, guardarContexto,
  obtenerPartesInteresadas, crearParteInteresada, actualizarParteInteresada, eliminarParteInteresada,
  obtenerFoda, crearFodaItem, actualizarFodaItem, eliminarFodaItem,
  obtenerRequisitosLegales, crearRequisitoLegal, actualizarRequisitoLegal, eliminarRequisitoLegal,
  obtenerAspectos, crearAspecto, actualizarAspecto, eliminarAspecto,
  obtenerResiduos, crearResiduo, actualizarResiduo, eliminarResiduo,
  obtenerConsumos, upsertConsumo, eliminarConsumo,
  obtenerProcesos, crearProceso, actualizarProceso, eliminarProceso,
  obtenerKpis, crearKpi, actualizarKpi, eliminarKpi, registrarMedicion, eliminarMedicion,
  obtenerNC, crearNC, actualizarNC, eliminarNC,
  obtenerSatisfaccion, crearSatisfaccion, actualizarSatisfaccion, eliminarSatisfaccion,
  obtenerAuditorias, crearAuditoria, actualizarAuditoria, eliminarAuditoria,
  obtenerRevisiones, crearRevision, actualizarRevision, eliminarRevision,
  obtenerObjetivosSst, crearObjetivoSst, actualizarObjetivoSst, eliminarObjetivoSst,
  obtenerContratistas, crearContratista, actualizarContratista, eliminarContratista,
  obtenerResumen,
} = require('../controladores/sgiController');

const router = express.Router();

router.get('/resumen', obtenerResumen);

router.get('/contexto', obtenerContexto);
router.post('/contexto', guardarContexto);

router.get('/partes-interesadas', obtenerPartesInteresadas);
router.post('/partes-interesadas', crearParteInteresada);
router.put('/partes-interesadas/:id', actualizarParteInteresada);
router.delete('/partes-interesadas/:id', eliminarParteInteresada);

router.get('/foda', obtenerFoda);
router.post('/foda', crearFodaItem);
router.put('/foda/:id', actualizarFodaItem);
router.delete('/foda/:id', eliminarFodaItem);

router.get('/requisitos-legales', obtenerRequisitosLegales);
router.post('/requisitos-legales', crearRequisitoLegal);
router.put('/requisitos-legales/:id', actualizarRequisitoLegal);
router.delete('/requisitos-legales/:id', eliminarRequisitoLegal);

router.get('/aspectos-impactos', obtenerAspectos);
router.post('/aspectos-impactos', crearAspecto);
router.put('/aspectos-impactos/:id', actualizarAspecto);
router.delete('/aspectos-impactos/:id', eliminarAspecto);

router.get('/residuos', obtenerResiduos);
router.post('/residuos', crearResiduo);
router.put('/residuos/:id', actualizarResiduo);
router.delete('/residuos/:id', eliminarResiduo);

router.get('/consumos', obtenerConsumos);
router.post('/consumos', upsertConsumo);
router.delete('/consumos/:id', eliminarConsumo);

router.get('/procesos', obtenerProcesos);
router.post('/procesos', crearProceso);
router.put('/procesos/:id', actualizarProceso);
router.delete('/procesos/:id', eliminarProceso);

router.get('/kpis', obtenerKpis);
router.post('/kpis', crearKpi);
router.put('/kpis/:id', actualizarKpi);
router.delete('/kpis/:id', eliminarKpi);
router.post('/kpis/medicion', registrarMedicion);
router.delete('/kpis/medicion/:id', eliminarMedicion);

router.get('/no-conformidades', obtenerNC);
router.post('/no-conformidades', crearNC);
router.put('/no-conformidades/:id', actualizarNC);
router.delete('/no-conformidades/:id', eliminarNC);

router.get('/satisfaccion', obtenerSatisfaccion);
router.post('/satisfaccion', crearSatisfaccion);
router.put('/satisfaccion/:id', actualizarSatisfaccion);
router.delete('/satisfaccion/:id', eliminarSatisfaccion);

router.get('/auditorias', obtenerAuditorias);
router.post('/auditorias', crearAuditoria);
router.put('/auditorias/:id', actualizarAuditoria);
router.delete('/auditorias/:id', eliminarAuditoria);

router.get('/revision-direccion', obtenerRevisiones);
router.post('/revision-direccion', crearRevision);
router.put('/revision-direccion/:id', actualizarRevision);
router.delete('/revision-direccion/:id', eliminarRevision);

router.get('/objetivos-sst', obtenerObjetivosSst);
router.post('/objetivos-sst', crearObjetivoSst);
router.put('/objetivos-sst/:id', actualizarObjetivoSst);
router.delete('/objetivos-sst/:id', eliminarObjetivoSst);

router.get('/contratistas', obtenerContratistas);
router.post('/contratistas', crearContratista);
router.put('/contratistas/:id', actualizarContratista);
router.delete('/contratistas/:id', eliminarContratista);

module.exports = router;
