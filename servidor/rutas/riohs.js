const express = require('express');
const { subirDocumento } = require('../middleware/uploadRiohs.middleware');
const {
  obtenerItems,
  actualizarItem,
  obtenerResumenRIOHS,
  subirArchivoItem,
  eliminarArchivoItem,
  obtenerHistorialItem,
  obtenerCarpetas,
  obtenerDocumentos,
  actualizarDocumento,
  obtenerResumenSST,
  subirArchivoDocumento,
  eliminarArchivoDocumento,
  obtenerHistorialDocumento,
} = require('../controladores/riohsController');

// ── RIOHS Items ──────────────────────────────────────────────
const riohsRouter = express.Router();
riohsRouter.get('/items', obtenerItems);
riohsRouter.put('/items/:id', actualizarItem);
riohsRouter.get('/resumen', obtenerResumenRIOHS);
riohsRouter.post('/items/:id/archivo', subirDocumento.single('archivo'), subirArchivoItem);
riohsRouter.delete('/items/:id/archivo/:archivoId', eliminarArchivoItem);
riohsRouter.get('/items/:id/historial', obtenerHistorialItem);

// ── SST Documentos ───────────────────────────────────────────
const sstRouter = express.Router();
sstRouter.get('/carpetas', obtenerCarpetas);
sstRouter.get('/documentos', obtenerDocumentos);
sstRouter.put('/documentos/:id', actualizarDocumento);
sstRouter.get('/resumen', obtenerResumenSST);
sstRouter.post('/documentos/:id/archivo', subirDocumento.single('archivo'), subirArchivoDocumento);
sstRouter.delete('/documentos/:id/archivo/:archivoId', eliminarArchivoDocumento);
sstRouter.get('/documentos/:id/historial', obtenerHistorialDocumento);

module.exports = { riohsRouter, sstRouter };
