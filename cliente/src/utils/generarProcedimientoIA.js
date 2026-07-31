// Llama al proxy backend — NUNCA a Anthropic directamente (API key protegida en servidor)
export async function generarProcedimientoConIA(datos) {
  const res = await fetch('/api/procedimientos/generar-ia', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error || `Error ${res.status}`);
  }
  return json;
}
