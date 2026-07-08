// ============================================================
// Botón grande de captura de fotografía (cámara o galería)
// Pensado para uso en terreno desde un celular durante la inspección
// ============================================================
import { useRef, useState } from 'react';

export default function CapturaFoto({ etiqueta = 'Tomar / adjuntar foto', archivo, onCambiar }) {
  const inputRef = useRef(null);
  const [previsualizacion, setPrevisualizacion] = useState(null);

  function manejarSeleccion(evento) {
    const archivoSeleccionado = evento.target.files?.[0];
    if (!archivoSeleccionado) return;
    setPrevisualizacion(URL.createObjectURL(archivoSeleccionado));
    onCambiar(archivoSeleccionado);
  }

  function quitarFoto() {
    setPrevisualizacion(null);
    onCambiar(null);
    if (inputRef.current) inputRef.current.value = '';
  }

  const urlVista = previsualizacion || (typeof archivo === 'string' ? archivo : null);

  return (
    <div>
      {urlVista ? (
        <div className="relative inline-block">
          <img src={urlVista} alt="Foto del hallazgo" className="h-40 w-40 rounded-lg object-cover border border-gray-300 dark:border-marca-700" />
          <button
            type="button"
            onClick={quitarFoto}
            className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white shadow"
            aria-label="Quitar foto"
          >
            ✕
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-marca-400 bg-marca-50 px-4 py-6 text-marca-700 hover:bg-marca-100 dark:border-marca-600 dark:bg-marca-800/40 dark:text-marca-200 dark:hover:bg-marca-800"
        >
          <span className="text-3xl" aria-hidden="true">📷</span>
          <span className="text-sm font-medium">{etiqueta}</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={manejarSeleccion}
        className="hidden"
      />
    </div>
  );
}
