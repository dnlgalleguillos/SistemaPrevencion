// ============================================================
// PANTALLA 5 — Generación de Informe PDF
// Permite filtrar por período/sector/inspector y genera un PDF
// consolidado: resumen ejecutivo + tabla de hallazgos con foto,
// firma del prevencionista y pie de página con normativa aplicable.
// ============================================================
import { useEffect, useState } from 'react';
import api from '../utils/api';
import { generarPDFInformeGeneral } from '../utils/pdf';
import { useConstantes } from '../hooks/useConstantes';
import { formatFecha } from '../utils/fechas';
import Tarjeta from '../components/comunes/Tarjeta';
import FiltrosInspecciones from '../components/inspecciones/FiltrosInspecciones';

export default function Informes() {
  const { SECTORES } = useConstantes();
  const [filtros, setFiltros] = useState({});
  const [inspectores, setInspectores] = useState([]);
  const [vistaPrevia, setVistaPrevia] = useState(null);
  const [generando, setGenerando] = useState(false);

  useEffect(() => {
    api.get('/inspecciones/utilidades/inspectores').then(({ data }) => setInspectores(data));
  }, []);

  async function obtenerDatosInforme() {
    const { data: inspecciones } = await api.get('/inspecciones', { params: filtros });
    const detalles = await Promise.all(inspecciones.map((i) => api.get(`/inspecciones/${i.id}`)));
    const hallazgos = detalles.flatMap((respuesta) => respuesta.data.hallazgos);
    return { inspecciones, hallazgos };
  }

  function construirDescripcionPeriodo() {
    const desde = filtros.fechaDesde ? formatFecha(filtros.fechaDesde) : 'el inicio de los registros';
    const hasta = filtros.fechaHasta ? formatFecha(filtros.fechaHasta) : 'hoy';
    const partes = [`Período: desde ${desde} hasta ${hasta}`];
    if (filtros.sector) partes.push(`Sector: ${filtros.sector}`);
    if (filtros.inspector) partes.push(`Inspector: ${filtros.inspector}`);
    return partes.join(' · ');
  }

  async function calcularVistaPrevia() {
    const { inspecciones, hallazgos } = await obtenerDatosInforme();
    const cerrados = hallazgos.filter((h) => h.estado === 'cerrado').length;
    setVistaPrevia({
      totalInspecciones: inspecciones.length,
      totalHallazgos: hallazgos.length,
      criticos: hallazgos.filter((h) => h.nivel_riesgo === 'critico').length,
      importantes: hallazgos.filter((h) => h.nivel_riesgo === 'importante').length,
      menores: hallazgos.filter((h) => h.nivel_riesgo === 'menor').length,
      porcentajeCierre: hallazgos.length > 0 ? Math.round((cerrados / hallazgos.length) * 100) : 0,
    });
  }

  async function generarInforme() {
    setGenerando(true);
    try {
      const { inspecciones, hallazgos } = await obtenerDatosInforme();
      if (hallazgos.length === 0 && inspecciones.length === 0) {
        alert('No hay datos para el período/filtros seleccionados.');
        return;
      }
      await generarPDFInformeGeneral({ inspecciones, hallazgos, descripcionPeriodo: construirDescripcionPeriodo() });
    } catch (error) {
      alert(`No se pudo generar el informe: ${error.message}`);
    } finally {
      setGenerando(false);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">Generación de Informe PDF</h1>
      <p className="text-sm text-gray-500 dark:text-gray-400">
        Seleccione un período y filtros opcionales para generar el informe consolidado de inspecciones y hallazgos.
      </p>

      <FiltrosInspecciones filtros={filtros} setFiltros={setFiltros} sectores={SECTORES} inspectores={inspectores} />

      <Tarjeta titulo="Vista previa del resumen ejecutivo">
        <button
          onClick={calcularVistaPrevia}
          className="mb-3 rounded-lg border border-marca-600 px-3 py-1.5 text-sm font-medium text-marca-700 hover:bg-marca-50 dark:text-marca-200 dark:hover:bg-marca-800"
        >
          Calcular vista previa
        </button>

        {vistaPrevia && (
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
            {[
              { etiqueta: 'Inspecciones', valor: vistaPrevia.totalInspecciones },
              { etiqueta: 'Hallazgos', valor: vistaPrevia.totalHallazgos },
              { etiqueta: 'Críticos', valor: vistaPrevia.criticos },
              { etiqueta: 'Importantes', valor: vistaPrevia.importantes },
              { etiqueta: 'Menores', valor: vistaPrevia.menores },
              { etiqueta: '% cierre', valor: `${vistaPrevia.porcentajeCierre}%` },
            ].map((dato) => (
              <div key={dato.etiqueta} className="rounded-lg border border-gray-200 p-2 text-center dark:border-marca-700">
                <p className="text-lg font-bold text-marca-700 dark:text-marca-200">{dato.valor}</p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400">{dato.etiqueta}</p>
              </div>
            ))}
          </div>
        )}
      </Tarjeta>

      <button
        onClick={generarInforme}
        disabled={generando}
        className="w-full rounded-lg bg-marca-600 px-4 py-3 text-sm font-semibold text-white hover:bg-marca-700 disabled:opacity-50 sm:w-auto"
      >
        {generando ? 'Generando PDF...' : '🧾 Generar informe PDF'}
      </button>
    </div>
  );
}
