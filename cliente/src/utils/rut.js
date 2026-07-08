// ============================================================
// Formateo automático de RUT chileno: X.XXX.XXX-X
// ============================================================
export function formatearRut(valor) {
  const limpio = valor.replace(/[^0-9kK]/g, '').toUpperCase();
  if (!limpio) return '';

  const cuerpo = limpio.slice(0, -1);
  const dv = limpio.slice(-1);
  const cuerpoFormateado = cuerpo.replace(/\B(?=(\d{3})+(?!\d))/g, '.');

  return cuerpo ? `${cuerpoFormateado}-${dv}` : dv;
}
