// ============================================================
// Tarjeta de un hallazgo en la Gestión de Hallazgos, con semáforo
// visual de plazo y acción de cierre
// ============================================================
import { INFO_RIESGO, INFO_ESTADO_HALLAZGO } from '../../utils/riesgo';
import { calcularSemaforo, CLASES_SEMAFORO, PUNTO_SEMAFORO } from '../../utils/semaforo';
import { formatFecha } from '../../utils/fechas';

export default function TarjetaHallazgo({ hallazgo, onCerrar }) {
  const semaforo = calcularSemaforo(hallazgo.plazo_correccion, hallazgo.estado);
  const esCritico = hallazgo.nivel_riesgo === 'critico';

  return (
    <div
      className={`flex flex-col gap-3 rounded-xl border p-3 shadow-sm sm:flex-row ${
        esCritico && hallazgo.estado !== 'cerrado' ? 'border-red-400 ring-1 ring-red-200 dark:ring-red-900' : 'border-gray-200 dark:border-marca-700'
      }`}
    >
      {hallazgo.foto_path && (
        <img src={hallazgo.foto_path} alt="Foto del hallazgo" className="h-24 w-full shrink-0 rounded-lg object-cover sm:h-20 sm:w-20" />
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`rounded px-2 py-0.5 text-[11px] font-semibold uppercase ${INFO_RIESGO[hallazgo.nivel_riesgo].badge}`}>
            {INFO_RIESGO[hallazgo.nivel_riesgo].etiqueta}
          </span>
          <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${INFO_ESTADO_HALLAZGO[hallazgo.estado].clase}`}>
            {INFO_ESTADO_HALLAZGO[hallazgo.estado].etiqueta}
          </span>
          <span className="text-[11px] text-gray-500 dark:text-gray-400">{hallazgo.sector}</span>
        </div>

        <p className="mt-1 text-sm text-gray-700 dark:text-gray-200">{hallazgo.descripcion}</p>

        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
          Responsable: <span className="font-medium">{hallazgo.responsable_nombre}</span> ({hallazgo.area_responsable})
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-2">
          <span className={`flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${CLASES_SEMAFORO[semaforo.color]}`}>
            <span className={`h-2 w-2 rounded-full ${PUNTO_SEMAFORO[semaforo.color]}`} />
            Plazo {formatFecha(hallazgo.plazo_correccion)} · {semaforo.etiqueta}
          </span>
          {hallazgo.normativa && <span className="text-[11px] text-gray-400">{hallazgo.normativa}</span>}
        </div>

        {hallazgo.estado === 'cerrado' && hallazgo.accion_correctiva && (
          <div className="mt-2 rounded-lg bg-green-50 p-2 text-xs text-green-800 dark:bg-green-900/20 dark:text-green-300">
            <span className="font-medium">Cierre ({formatFecha(hallazgo.fecha_cierre)}): </span>
            {hallazgo.accion_correctiva}
          </div>
        )}
      </div>

      {hallazgo.estado !== 'cerrado' && (
        <div className="flex shrink-0 items-start">
          <button
            onClick={() => onCerrar(hallazgo)}
            className="w-full rounded-lg bg-marca-600 px-3 py-2 text-sm font-medium text-white hover:bg-marca-700 sm:w-auto"
          >
            Cerrar hallazgo
          </button>
        </div>
      )}
    </div>
  );
}
