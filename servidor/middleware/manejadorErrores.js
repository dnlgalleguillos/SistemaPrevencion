// ============================================================
// Middleware centralizado de manejo de errores
// ============================================================
function manejadorErrores(err, req, res, next) {
  console.error('Error en la solicitud:', err.message);
  const codigo = err.codigo || 500;
  res.status(codigo).json({
    error: err.message || 'Error interno del servidor.',
  });
}

module.exports = { manejadorErrores };
