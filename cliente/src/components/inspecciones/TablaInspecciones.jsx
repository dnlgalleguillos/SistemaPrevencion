// ============================================================
// Tabla de inspecciones realizadas/programadas con acciones por fila
// ============================================================
import { formatFecha } from '../../utils/fechas';
import { INFO_ESTADO_INSPECCION } from '../../utils/riesgo';

export default function TablaInspecciones({ inspecciones, onVerDetalle, onGenerarPDF, onEditar, generandoPdfId }) {
  if (inspecciones.length === 0) {
    return <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">No hay inspecciones que coincidan con los filtros.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="border-b border-gray-200 text-xs uppercase text-gray-500 dark:border-marca-700 dark:text-gray-400">
            <th className="py-2 pr-3">Fecha</th>
            <th className="py-2 pr-3">Sector</th>
            <th className="py-2 pr-3">Inspector</th>
            <th className="py-2 pr-3 text-center">N° hallazgos</th>
            <th className="py-2 pr-3 text-center">Críticos abiertos</th>
            <th className="py-2 pr-3">Estado</th>
            <th className="py-2 pr-3 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100 dark:divide-marca-800">
          {inspecciones.map((insp) => (
            <tr key={insp.id} className="hover:bg-gray-50 dark:hover:bg-marca-800/40">
              <td className="py-2.5 pr-3 whitespace-nowrap">{formatFecha(insp.fecha)} <span className="text-gray-400">{insp.hora}</span></td>
              <td className="py-2.5 pr-3">{insp.sector}</td>
              <td className="py-2.5 pr-3">{insp.inspector_nombre}</td>
              <td className="py-2.5 pr-3 text-center">{insp.total_hallazgos}</td>
              <td className="py-2.5 pr-3 text-center">
                {insp.criticos_abiertos > 0 ? (
                  <span className="rounded-full bg-red-600 px-2 py-0.5 text-xs font-bold text-white">{insp.criticos_abiertos}</span>
                ) : (
                  <span className="text-gray-400">0</span>
                )}
              </td>
              <td className="py-2.5 pr-3">
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${INFO_ESTADO_INSPECCION[insp.estado]?.clase}`}>
                  {INFO_ESTADO_INSPECCION[insp.estado]?.etiqueta || insp.estado}
                </span>
              </td>
              <td className="py-2.5 pr-3 text-right">
                <div className="flex justify-end gap-2 text-xs font-medium">
                  <button onClick={() => onVerDetalle(insp.id)} className="text-marca-600 hover:underline dark:text-marca-300">
                    Ver
                  </button>
                  <button
                    onClick={() => onGenerarPDF(insp.id)}
                    disabled={generandoPdfId === insp.id}
                    className="text-gray-600 hover:underline disabled:opacity-50 dark:text-gray-300"
                  >
                    {generandoPdfId === insp.id ? 'Generando...' : 'PDF'}
                  </button>
                  <button onClick={() => onEditar(insp.id)} className="text-yellow-700 hover:underline dark:text-yellow-400">
                    Editar
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
