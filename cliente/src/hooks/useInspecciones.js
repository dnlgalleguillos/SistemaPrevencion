// ============================================================
// Hook: listado de inspecciones con filtros
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import api from '../utils/api';

export function useInspecciones(filtrosIniciales = {}) {
  const [inspecciones, setInspecciones] = useState([]);
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const recargar = useCallback(() => {
    setCargando(true);
    api
      .get('/inspecciones', { params: filtros })
      .then((respuesta) => setInspecciones(respuesta.data))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [filtros]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { inspecciones, filtros, setFiltros, cargando, error, recargar };
}
