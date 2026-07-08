// ============================================================
// Hook: modo oscuro (opcional), persistido en localStorage
// ============================================================
import { useEffect, useState } from 'react';

const CLAVE_TEMA = 'inspecciones_tema';

export function useTema() {
  const [oscuro, setOscuro] = useState(() => localStorage.getItem(CLAVE_TEMA) === 'oscuro');

  useEffect(() => {
    const raiz = document.documentElement;
    if (oscuro) {
      raiz.classList.add('dark');
      localStorage.setItem(CLAVE_TEMA, 'oscuro');
    } else {
      raiz.classList.remove('dark');
      localStorage.setItem(CLAVE_TEMA, 'claro');
    }
  }, [oscuro]);

  return { oscuro, alternarTema: () => setOscuro((valor) => !valor) };
}
