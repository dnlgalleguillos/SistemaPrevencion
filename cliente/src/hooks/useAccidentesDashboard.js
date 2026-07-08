// ============================================================
// Hook: datos agregados del Dashboard de Accidentes (Pantalla A)
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import api from '../utils/api';

export function useAccidentesDashboard() {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const recargar = useCallback(() => {
    setCargando(true);
    api
      .get('/accidentes/dashboard/resumen')
      .then((respuesta) => setDatos(respuesta.data))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { datos, cargando, error, recargar };
}
