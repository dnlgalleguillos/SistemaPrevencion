// ============================================================
// Filtros de la Gestión de Hallazgos: riesgo, sector, responsable,
// estado y vencidos (plazo superado)
// ============================================================
import Tarjeta from '../comunes/Tarjeta';

export default function FiltrosHallazgos({ filtros, setFiltros, sectores, responsables, nivelesRiesgo }) {
  function actualizar(campo, valor) {
    setFiltros((anterior) => ({ ...anterior, [campo]: valor || undefined }));
  }

  function alternarVencidos() {
    setFiltros((anterior) => ({ ...anterior, vencidos: anterior.vencidos ? undefined : 'true' }));
  }

  function limpiar() {
    setFiltros({});
  }

  return (
    <Tarjeta titulo="Filtros" acciones={<button onClick={limpiar} className="text-xs font-medium text-marca-600 underline dark:text-marca-300">Limpiar</button>}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Nivel de riesgo</label>
          <select
            value={filtros.nivelRiesgo || ''}
            onChange={(e) => actualizar('nivelRiesgo', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-marca-600 dark:bg-marca-800 dark:text-white"
          >
            <option value="">Todos</option>
            {nivelesRiesgo.map((n) => (
              <option key={n.valor} value={n.valor}>{n.etiqueta}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Sector</label>
          <select
            value={filtros.sector || ''}
            onChange={(e) => actualizar('sector', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-marca-600 dark:bg-marca-800 dark:text-white"
          >
            <option value="">Todos</option>
            {sectores.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Responsable</label>
          <select
            value={filtros.responsable || ''}
            onChange={(e) => actualizar('responsable', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-marca-600 dark:bg-marca-800 dark:text-white"
          >
            <option value="">Todos</option>
            {responsables.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Estado</label>
          <select
            value={filtros.estado || ''}
            onChange={(e) => actualizar('estado', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-marca-600 dark:bg-marca-800 dark:text-white"
          >
            <option value="">Todos</option>
            <option value="abierto">Abierto</option>
            <option value="en_proceso">En proceso</option>
            <option value="cerrado">Cerrado</option>
          </select>
        </div>
        <label className="flex items-center gap-2 self-end pb-1.5 text-sm text-gray-600 dark:text-gray-300">
          <input type="checkbox" checked={Boolean(filtros.vencidos)} onChange={alternarVencidos} className="h-4 w-4 rounded accent-marca-600" />
          Solo vencidos
        </label>
      </div>
    </Tarjeta>
  );
}
