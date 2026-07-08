// ============================================================
// Filtros del listado de inspecciones: fecha (rango), sector,
// inspector y estado (con hallazgos abiertos / cerrada)
// ============================================================
import Tarjeta from '../comunes/Tarjeta';

export default function FiltrosInspecciones({ filtros, setFiltros, sectores, inspectores }) {
  function actualizar(campo, valor) {
    setFiltros((anterior) => ({ ...anterior, [campo]: valor || undefined }));
  }

  function limpiar() {
    setFiltros({});
  }

  return (
    <Tarjeta titulo="Filtros" acciones={<button onClick={limpiar} className="text-xs font-medium text-marca-600 underline dark:text-marca-300">Limpiar</button>}>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Desde</label>
          <input
            type="date"
            value={filtros.fechaDesde || ''}
            onChange={(e) => actualizar('fechaDesde', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-marca-600 dark:bg-marca-800 dark:text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Hasta</label>
          <input
            type="date"
            value={filtros.fechaHasta || ''}
            onChange={(e) => actualizar('fechaHasta', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-marca-600 dark:bg-marca-800 dark:text-white"
          />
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
          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Inspector</label>
          <select
            value={filtros.inspector || ''}
            onChange={(e) => actualizar('inspector', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-marca-600 dark:bg-marca-800 dark:text-white"
          >
            <option value="">Todos</option>
            {inspectores.map((i) => (
              <option key={i} value={i}>{i}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Estado</label>
          <select
            value={filtros.estadoAvance || ''}
            onChange={(e) => actualizar('estadoAvance', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-marca-600 dark:bg-marca-800 dark:text-white"
          >
            <option value="">Todos</option>
            <option value="con_abiertos">Con hallazgos abiertos</option>
            <option value="cerrada">Cerrada</option>
          </select>
        </div>
      </div>
    </Tarjeta>
  );
}
