// ============================================================
// Hook: constantes del dominio (sectores, tipos, niveles, normativas)
// Se obtienen del backend para no duplicar listas en el frontend
// ============================================================
import { useEffect, useState } from 'react';
import api from '../utils/api';

const VALOR_INICIAL = {
  SECTORES: [],
  TIPOS_INSPECCION: [],
  NIVELES_RIESGO: [],
  NORMATIVAS: [],
  ESTADOS_INSPECCION: [],
  ESTADOS_HALLAZGO: [],
  TIPOS_EVENTO: [],
  ESTADOS_ACCIDENTE: [],
  ESTADOS_ACCION_CORRECTIVA: [],
  METODOS_INVESTIGACION: [],
  RAMAS_ISHIKAWA: [],
  INDICADORES_DS67: {},
};

export function useConstantes() {
  const [constantes, setConstantes] = useState(VALOR_INICIAL);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    api
      .get('/constantes')
      .then((respuesta) => setConstantes(respuesta.data))
      .finally(() => setCargando(false));
  }, []);

  return { ...constantes, cargando };
}
