// ============================================================
// Hook: listado de eventos (accidentes/incidentes) con filtros
// ============================================================
import { useCallback, useEffect, useState } from 'react';
import api from '../utils/api';

export function useAccidentes(filtrosIniciales = {}) {
  const [accidentes, setAccidentes] = useState([]);
  const [filtros, setFiltros] = useState(filtrosIniciales);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  const recargar = useCallback(() => {
    setCargando(true);
    api
      .get('/accidentes', { params: filtros })
      .then((respuesta) => setAccidentes(respuesta.data))
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, [filtros]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { accidentes, filtros, setFiltros, cargando, error, recargar };
}
