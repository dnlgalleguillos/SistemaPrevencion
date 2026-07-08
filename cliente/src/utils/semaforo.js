// ============================================================
// Lógica del semáforo visual de plazos de corrección
// Verde: dentro de plazo | Amarillo: vence en menos de 3 días | Rojo: vencido
// ============================================================
import { diasHasta } from './fechas';

export function calcularSemaforo(plazoCorreccion, estado) {
  if (estado === 'cerrado') {
    return { color: 'verde', etiqueta: 'Cerrado' };
  }

  const dias = diasHasta(plazoCorreccion);

  if (dias < 0) {
    return { color: 'rojo', etiqueta: `Vencido hace ${Math.abs(dias)} día(s)` };
  }
  if (dias < 3) {
    return { color: 'amarillo', etiqueta: dias === 0 ? 'Vence hoy' : `Vence en ${dias} día(s)` };
  }
  return { color: 'verde', etiqueta: `Vence en ${dias} día(s)` };
}

// Clases de Tailwind asociadas a cada color del semáforo
export const CLASES_SEMAFORO = {
  verde: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300 border-green-400',
  amarillo: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-300 border-yellow-400',
  rojo: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300 border-red-400',
};

export const PUNTO_SEMAFORO = {
  verde: 'bg-green-500',
  amarillo: 'bg-yellow-500',
  rojo: 'bg-red-500',
};
