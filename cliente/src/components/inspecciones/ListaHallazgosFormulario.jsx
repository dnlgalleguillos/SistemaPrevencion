// ============================================================
// Lista de hallazgos agregados en el formulario de Nueva Inspección
// ============================================================
import Tarjeta from '../comunes/Tarjeta';
import { INFO_RIESGO } from '../../utils/riesgo';
import { formatFecha } from '../../utils/fechas';

export default function ListaHallazgosFormulario({ hallazgos, onEditar, onEliminar, onAgregar }) {
  return (
    <Tarjeta
      titulo={`2. Hallazgos registrados (${hallazgos.length})`}
      acciones={
        <button
          type="button"
          onClick={onAgregar}
          className="rounded-lg bg-marca-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-marca-700"
        >
          + Agregar hallazgo
        </button>
      }
    >
      {hallazgos.length === 0 ? (
        <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
          Aún no ha registrado hallazgos. Use el botón "Agregar hallazgo" para comenzar.
        </p>
      ) : (
        <ul className="space-y-2">
          {hallazgos.map((h, indice) => (
            <li
              key={indice}
              className="flex items-start gap-3 rounded-lg border border-gray-200 p-3 dark:border-marca-700"
            >
              {h.foto && (
                <img
                  src={typeof h.foto === 'string' ? h.foto : URL.createObjectURL(h.foto)}
                  alt="Foto del hallazgo"
                  className="h-14 w-14 shrink-0 rounded-lg object-cover"
                />
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${INFO_RIESGO[h.nivel_riesgo].badge}`}>
                    {INFO_RIESGO[h.nivel_riesgo].etiqueta}
                  </span>
                  {h.normativa && <span className="text-[11px] text-gray-500 dark:text-gray-400">{h.normativa}</span>}
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-gray-700 dark:text-gray-200">{h.descripcion}</p>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Responsable: {h.responsable_nombre} ({h.area_responsable}) · Plazo: {formatFecha(h.plazo_correccion)}
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-1 text-xs">
                <button onClick={() => onEditar(indice)} className="text-marca-600 hover:underline dark:text-marca-300">
                  Editar
                </button>
                <button onClick={() => onEliminar(indice)} className="text-red-600 hover:underline dark:text-red-400">
                  Quitar
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Tarjeta>
  );
}
