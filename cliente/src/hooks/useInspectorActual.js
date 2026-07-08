// ============================================================
// Hook: usuario "logueado" (simulado)
// Este prototipo no implementa autenticación real; el nombre del
// inspector que opera la app se guarda en localStorage y se usa
// automáticamente como "Inspector" en el encabezado de cada
// nueva inspección. Pensado para ampliarse con login real más adelante.
// ============================================================
import { useState, useEffect } from 'react';

const CLAVE_INSPECTOR = 'inspecciones_inspector_actual';

export function useInspectorActual() {
  const [inspector, setInspectorState] = useState(
    () => localStorage.getItem(CLAVE_INSPECTOR) || 'Daniel Galleguillos Cruz'
  );

  useEffect(() => {
    if (inspector) {
      localStorage.setItem(CLAVE_INSPECTOR, inspector);
    }
  }, [inspector]);

  function setInspector(nombre) {
    setInspectorState(nombre.trim());
  }

  return { inspector, setInspector };
}
