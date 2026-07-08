import { useState } from 'react';

export function useSubirArchivo(apiEndpoint) {
  const [subiendo, setSubiendo] = useState(false);
  const [progreso, setProgreso] = useState(0);
  const [error, setError] = useState(null);

  const subirArchivo = async (archivo, metadata = {}) => {
    setSubiendo(true);
    setProgreso(0);
    setError(null);

    const formData = new FormData();
    formData.append('archivo', archivo);
    if (metadata.version) formData.append('version', metadata.version);
    if (metadata.fecha_vigencia) formData.append('fecha_vigencia', metadata.fecha_vigencia);
    if (metadata.observaciones) formData.append('observaciones', metadata.observaciones);

    // Progreso simulado hasta 90%
    const intervalo = setInterval(() => {
      setProgreso((p) => {
        if (p >= 90) { clearInterval(intervalo); return 90; }
        return p + 10;
      });
    }, 100);

    try {
      const res = await fetch(`${apiEndpoint}/archivo`, { method: 'POST', body: formData });
      if (!res.ok) {
        const datos = await res.json().catch(() => ({}));
        throw new Error(datos.error || 'Error al subir el archivo');
      }
      const data = await res.json();
      clearInterval(intervalo);
      setProgreso(100);
      return data;
    } catch (err) {
      clearInterval(intervalo);
      setError(err.message);
      throw err;
    } finally {
      setSubiendo(false);
    }
  };

  const eliminarArchivo = async (archivoId) => {
    const res = await fetch(`${apiEndpoint}/archivo/${archivoId}`, { method: 'DELETE' });
    if (!res.ok) throw new Error('Error al eliminar el archivo');
    return res.json();
  };

  const resetProgreso = () => { setProgreso(0); setError(null); };

  return { subirArchivo, eliminarArchivo, subiendo, progreso, error, resetProgreso };
}
