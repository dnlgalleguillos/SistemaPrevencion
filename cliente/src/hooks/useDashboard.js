// ============================================================
// Hook: datos agregados del dashboard
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import api from '../utils/api';

export function useDashboard() {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const recargar = useCallback(() => {
    setCargando(true);
    api
      .get('/dashboard/resumen')
      .then((respuesta) => setDatos(respuesta.data))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { datos, cargando, error, recargar };
}
