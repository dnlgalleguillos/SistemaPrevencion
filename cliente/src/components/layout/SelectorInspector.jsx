// ============================================================
// Selector del "usuario logueado" (inspector actual del prototipo)
// ============================================================
import { useState } from 'react';

export default function SelectorInspector({ inspector, setInspector }) {
  const [editando, setEditando] = useState(!inspector);
  const [valor, setValor] = useState(inspector || '');

  function guardar(evento) {
    evento.preventDefault();
    if (!valor.trim()) return;
    setInspector(valor.trim());
    setEditando(false);
  }

  if (editando) {
    return (
      <form onSubmit={guardar} className="flex items-center gap-2">
        <input
          autoFocus
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          placeholder="Tu nombre"
          className="w-20 rounded-lg border border-white/40 bg-white/20 px-2 py-1 text-sm text-white placeholder-white/70 sm:w-40"
        />
        <button type="submit" className="rounded-lg bg-marca-500 px-3 py-1 text-sm font-medium text-white hover:bg-marca-600">
          Entrar
        </button>
      </form>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setEditando(true)}
      className="flex items-center gap-2 rounded-full pr-3 hover:bg-white/10"
      title="Cambiar inspector"
    >
      <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-marca-300 bg-marca-800 text-sm font-bold text-white">
        {inspector?.[0]?.toUpperCase() || '?'}
      </span>
      <span className="text-sm font-medium text-white">{inspector}</span>
    </button>
  );
}
