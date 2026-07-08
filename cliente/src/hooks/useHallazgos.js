// ============================================================
// Hook: listado de hallazgos con filtros
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import api from '../utils/api';

export function useHallazgos(filtrosIniciales = {}) {
  const [hallazgos, setHallazgos] = useState([]);
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const recargar = useCallback(() => {
    setCargando(true);
    api
      .get('/hallazgos', { params: filtros })
      .then((respuesta) => setHallazgos(respuesta.data))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [filtros]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { hallazgos, filtros, setFiltros, cargando, error, recargar };
}
