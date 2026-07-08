// ============================================================
// Captura de firma del inspector mediante un canvas táctil
// ============================================================
import { useEffect, useRef, useState } from 'react';

export default function FirmaCanvas({ onCambiar }) {
  const canvasRef = useRef(null);
  const dibujando = useRef(false);
  const [tieneTrazo, setTieneTrazo] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const contexto = canvas.getContext('2d');
    contexto.lineWidth = 2.5;
    contexto.lineCap = 'round';
    contexto.strokeStyle = '#1f4d2c';
  }, []);

  function obtenerPosicion(evento) {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const punto = evento.touches ? evento.touches[0] : evento;
    return {
      x: ((punto.clientX - rect.left) / rect.width) * canvas.width,
      y: ((punto.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function iniciarTrazo(evento) {
    evento.preventDefault();
    dibujando.current = true;
    const { x, y } = obtenerPosicion(evento);
    const contexto = canvasRef.current.getContext('2d');
    contexto.beginPath();
    contexto.moveTo(x, y);
  }

  function trazar(evento) {
    if (!dibujando.current) return;
    evento.preventDefault();
    const { x, y } = obtenerPosicion(evento);
    const contexto = canvasRef.current.getContext('2d');
    contexto.lineTo(x, y);
    contexto.stroke();
    setTieneTrazo(true);
  }

  function finalizarTrazo() {
    if (!dibujando.current) return;
    dibujando.current = false;
    onCambiar(canvasRef.current.toDataURL('image/png'));
  }

  function limpiar() {
    const canvas = canvasRef.current;
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    setTieneTrazo(false);
    onCambiar(null);
  }

  return (
    <div>
      <canvas
        ref={canvasRef}
        width={500}
        height={160}
        className="w-full touch-none rounded-lg border border-gray-300 bg-white dark:border-marca-700"
        onMouseDown={iniciarTrazo}
        onMouseMove={trazar}
        onMouseUp={finalizarTrazo}
        onMouseLeave={finalizarTrazo}
        onTouchStart={iniciarTrazo}
        onTouchMove={trazar}
        onTouchEnd={finalizarTrazo}
      />
      <div className="mt-2 flex items-center justify-between">
        <span className="text-xs text-gray-500 dark:text-gray-400">Firme con el dedo o el mouse</span>
        {tieneTrazo && (
          <button type="button" onClick={limpiar} className="text-xs font-medium text-marca-600 underline dark:text-marca-300">
            Borrar firma
          </button>
        )}
      </div>
    </div>
  );
}
