// ============================================================
// Lista de los 5 hallazgos más antiguos sin cerrar
// ============================================================
import { Link } from 'react-router-dom';
import Tarjeta from '../comunes/Tarjeta';
import { INFO_RIESGO } from '../../utils/riesgo';

export default function HallazgosAntiguos({ hallazgos = [] }) {
  return (
    <Tarjeta titulo="Hallazgos más antiguos sin cerrar">
      {hallazgos.length === 0 ? (
        <p className="py-4 text-center text-sm text-gray-500 dark:text-gray-400">
          No hay hallazgos pendientes de cierre. ¡Buen trabajo!
        </p>
      ) : (
        <ul className="divide-y divide-slate-100 dark:divide-marca-800">
          {hallazgos.map((h) => (
            <li key={h.id} className="flex items-start justify-between gap-3 py-2.5">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className={`rounded px-2 py-0.5 text-[11px] font-semibold uppercase ${INFO_RIESGO[h.nivel_riesgo].badge}`}>
                    {INFO_RIESGO[h.nivel_riesgo].etiqueta}
                  </span>
                  <span className="ml-2 truncate text-[13px] text-slate-500 dark:text-gray-400">{h.sector}</span>
                </div>
                <p className="mt-1 truncate text-sm text-slate-700 dark:text-gray-200">{h.descripcion}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-xl font-bold text-red-500 dark:text-marca-200">{h.dias_transcurridos}</p>
                <p className="text-[11px] text-slate-400 dark:text-gray-400">días</p>
              </div>
            </li>
          ))}
        </ul>
      )}
      <Link to="/hallazgos" className="mt-3 inline-block text-sm font-medium text-marca-500 hover:text-marca-900 dark:text-marca-300">
        Ver todos los hallazgos →
      </Link>
    </Tarjeta>
  );
}
