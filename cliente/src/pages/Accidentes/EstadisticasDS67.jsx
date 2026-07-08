// ============================================================
// PANTALLA E — Estadísticas DS 67 (indicadores legales y semáforo de metas)
// ============================================================
import { useEstadisticasDS67 } from '../../hooks/useEstadisticasDS67';
import { INFO_SEMAFORO_META, exportarTablaExcel, formatMesCorto } from '../../utils/accidentes';
import Spinner from '../../components/comunes/Spinner';
import Tarjeta from '../../components/comunes/Tarjeta';

const INDICADORES = [
  { clave: 'tasaAccidentabilidad', etiqueta: 'Tasa de accidentabilidad', sufijo: '%', metaClave: 'metaTasaAccidentabilidad' },
  { clave: 'indiceFrecuencia', etiqueta: 'Índice de frecuencia', sufijo: '', metaClave: 'metaIndiceFrecuencia' },
  { clave: 'indiceGravedad', etiqueta: 'Índice de gravedad', sufijo: '', metaClave: 'metaIndiceGravedad' },
];

function flechaComparativa(actual, anterior) {
  if (actual === anterior) return { simbolo: '→', clase: 'text-gray-500' };
  // Para estos indicadores, un valor más alto es peor (rojo) y más bajo es mejor (verde)
  return actual > anterior
    ? { simbolo: '↑', clase: 'text-red-600 dark:text-red-400' }
    : { simbolo: '↓', clase: 'text-green-600 dark:text-green-400' };
}

export default function EstadisticasDS67() {
  const { datos, cargando, error, recargar } = useEstadisticasDS67();

  if (cargando) return <Spinner texto="Calculando indicadores DS 67..." />;
  if (error) {
    return (
      <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-700 dark:bg-red-900/20 dark:text-red-300">
        Ocurrió un error al calcular las estadísticas: {error}
        <button onClick={recargar} className="ml-3 underline">Reintentar</button>
      </div>
    );
  }

  function exportar() {
    const columnas = [
      { clave: 'indicador', etiqueta: 'Indicador' },
      { clave: 'mesActual', etiqueta: `Mes actual (${formatMesCorto(datos.mes)})` },
      { clave: 'mesAnterior', etiqueta: 'Mes anterior' },
      { clave: 'anual', etiqueta: 'Acumulado anual' },
      { clave: 'meta', etiqueta: 'Meta' },
    ];
    const filas = INDICADORES.map((ind) => ({
      indicador: ind.etiqueta,
      mesActual: datos.mesActual[ind.clave],
      mesAnterior: datos.mesAnterior[ind.clave],
      anual: datos.anual[ind.clave],
      meta: datos.metas[ind.metaClave],
    }));
    exportarTablaExcel(filas, columnas, `estadisticas_ds67_${datos.mes}.xls`);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">Estadísticas DS 67</h1>
        <button onClick={exportar} className="rounded-lg bg-marca-600 px-4 py-2 text-sm font-medium text-white hover:bg-marca-700">
          📊 Exportar a Excel
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {INDICADORES.map((ind) => {
          const semaforo = INFO_SEMAFORO_META[datos.semaforo[ind.clave]];
          const flecha = flechaComparativa(datos.mesActual[ind.clave], datos.mesAnterior[ind.clave]);
          return (
            <Tarjeta key={ind.clave} titulo={ind.etiqueta}>
              <p className="text-3xl font-bold text-marca-700 dark:text-marca-200">
                {datos.mesActual[ind.clave]}{ind.sufijo}
              </p>
              <p className={`mt-1 text-xs font-medium ${flecha.clase}`}>
                {flecha.simbolo} vs. mes anterior ({datos.mesAnterior[ind.clave]}{ind.sufijo})
              </p>
              <span className={`mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${semaforo.clase}`}>
                {semaforo.icono} {semaforo.etiqueta}
              </span>
              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">Meta: {datos.metas[ind.metaClave]}{ind.sufijo} · Anual: {datos.anual[ind.clave]}{ind.sufijo}</p>
            </Tarjeta>
          );
        })}
      </div>

      <Tarjeta titulo="Comparativa mensual">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-xs uppercase text-gray-500 dark:border-marca-700 dark:text-gray-400">
                <th className="py-2 pr-3">Indicador</th>
                <th className="py-2 pr-3 text-right">Mes anterior</th>
                <th className="py-2 pr-3 text-right">Mes actual ({formatMesCorto(datos.mes)})</th>
                <th className="py-2 pr-3 text-right">Acumulado anual</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-marca-800">
              {INDICADORES.map((ind) => (
                <tr key={ind.clave}>
                  <td className="py-2 pr-3">{ind.etiqueta}</td>
                  <td className="py-2 pr-3 text-right">{datos.mesAnterior[ind.clave]}{ind.sufijo}</td>
                  <td className="py-2 pr-3 text-right font-semibold">{datos.mesActual[ind.clave]}{ind.sufijo}</td>
                  <td className="py-2 pr-3 text-right">{datos.anual[ind.clave]}{ind.sufijo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Tarjeta>
    </div>
  );
}
