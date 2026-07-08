// ============================================================
// Encabezado del formulario de Nueva Inspección
// Fecha/hora automáticas (editables), inspector logueado,
// sector y tipo de inspección
// ============================================================
import Tarjeta from '../comunes/Tarjeta';

export default function FormularioEncabezado({ encabezado, setEncabezado, sectores, tipos, soloLectura }) {
  function actualizar(campo, valor) {
    setEncabezado((anterior) => ({ ...anterior, [campo]: valor }));
  }

  return (
    <Tarjeta titulo="1. Encabezado de la inspección">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Fecha</label>
          <input
            type="date"
            value={encabezado.fecha}
            disabled={soloLectura}
            onChange={(e) => actualizar('fecha', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Hora</label>
          <input
            type="time"
            value={encabezado.hora}
            disabled={soloLectura}
            onChange={(e) => actualizar('hora', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Inspector</label>
          <input
            type="text"
            value={encabezado.inspector_nombre}
            onChange={(e) => actualizar('inspector_nombre', e.target.value)}
            placeholder="Nombre del inspector"
            className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Sector inspeccionado</label>
          <select
            value={encabezado.sector}
            disabled={soloLectura}
            onChange={(e) => actualizar('sector', e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
          >
            <option value="">Seleccione un sector...</option>
            {sectores.map((sector) => (
              <option key={sector} value={sector}>
                {sector}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Tipo de inspección</label>
          <div className="flex flex-wrap gap-2">
            {tipos.map((tipo) => (
              <button
                key={tipo.valor}
                type="button"
                disabled={soloLectura}
                onClick={() => actualizar('tipo', tipo.valor)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                  encabezado.tipo === tipo.valor
                    ? 'border-marca-600 bg-marca-600 text-white'
                    : 'border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-marca-600 dark:text-gray-300 dark:hover:bg-marca-800'
                }`}
              >
                {tipo.etiqueta}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Tarjeta>
  );
}
