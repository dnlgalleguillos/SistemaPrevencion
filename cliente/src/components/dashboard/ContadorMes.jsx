// ============================================================
// Contador de inspecciones del mes: realizadas vs programadas
// ============================================================
import Tarjeta from '../comunes/Tarjeta';

export default function ContadorMes({ realizadas = 0, programadas = 0 }) {
  const total = realizadas + programadas;
  const porcentaje = total > 0 ? Math.round((realizadas / total) * 100) : 0;

  return (
    <Tarjeta titulo="Inspecciones del mes">
      <div className="flex items-end gap-6">
        <div>
          <p className="text-4xl font-bold text-slate-800 dark:text-marca-200">{realizadas}</p>
          <p className="text-[13px] text-slate-500 dark:text-gray-400">Realizadas</p>
        </div>
        <div>
          <p className="text-4xl font-bold text-gray-400 dark:text-gray-500">{programadas}</p>
          <p className="text-[13px] text-slate-500 dark:text-gray-400">Programadas</p>
        </div>
        <div className="ml-auto text-right">
          <p className="text-xl font-bold text-marca-900 dark:text-marca-300">{porcentaje}%</p>
          <p className="text-[13px] text-slate-500 dark:text-gray-400">cumplimiento</p>
        </div>
      </div>
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-marca-800">
        <div className="h-full bg-marca-900" style={{ width: `${porcentaje}%` }} />
      </div>
    </Tarjeta>
  );
}
