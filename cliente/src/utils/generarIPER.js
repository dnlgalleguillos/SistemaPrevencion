// Llama al proxy backend — NUNCA a Anthropic directamente (API key protegida en servidor)
export async function generarIPERconIA(datos) {
  const res = await fetch('/api/matriz-iper/generar-ia', {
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

export async function guardarMatriz(datos) {
  const res = await fetch('/api/matriz-iper', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error || `Error ${res.status}`);
  return json;
}
