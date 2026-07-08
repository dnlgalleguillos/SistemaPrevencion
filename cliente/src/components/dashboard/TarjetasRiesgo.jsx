// ============================================================
// Hallazgos activos por nivel de riesgo (crítico / importante / menor)
// ============================================================
import { INFO_RIESGO } from '../../utils/riesgo';

const ACENTO = {
  critico:    { borde: 'border-t-red-500',   texto: 'text-red-500' },
  importante: { borde: 'border-t-amber-500', texto: 'text-amber-500' },
  menor:      { borde: 'border-t-green-500', texto: 'text-green-500' },
};

export default function TarjetasRiesgo({ porRiesgo = { critico: 0, importante: 0, menor: 0 } }) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {['critico', 'importante', 'menor'].map((nivel) => (
        <div
          key={nivel}
          className={`rounded-xl border-t-[3px] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.1),0_4px_12px_rgba(0,0,0,0.05)] dark:bg-marca-800/40 ${ACENTO[nivel].borde}`}
        >
          <p className={`text-4xl font-bold ${ACENTO[nivel].texto}`}>
            {porRiesgo[nivel] || 0}
          </p>
          <p className="text-[13px] font-medium text-slate-500 dark:text-gray-300">{INFO_RIESGO[nivel].etiqueta}</p>
        </div>
      ))}
    </div>
  );
}
