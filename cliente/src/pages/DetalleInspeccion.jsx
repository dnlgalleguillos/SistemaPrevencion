// ============================================================
// Detalle de una inspección puntual (acción "Ver detalle" del listado)
// ============================================================
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import { generarPDFInspeccion } from '../utils/pdf';
import { formatFechaHora } from '../utils/fechas';
import { INFO_RIESGO, INFO_ESTADO_HALLAZGO, INFO_ESTADO_INSPECCION } from '../utils/riesgo';
import { TIPOS_INSPECCION_ETIQUETA } from '../utils/tipos';
import Spinner from '../components/comunes/Spinner';
import Tarjeta from '../components/comunes/Tarjeta';

export default function DetalleInspeccion() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [inspeccion, setInspeccion] = useState(null);
  const [generandoPdf, setGenerandoPdf] = useState(false);

  useEffect(() => {
    api.get(`/inspecciones/${id}`).then(({ data }) => setInspeccion(data));
  }, [id]);

  if (!inspeccion) return <Spinner texto="Cargando inspección..." />;

  async function generarPdf() {
    setGenerandoPdf(true);
    try {
      await generarPDFInspeccion(inspeccion);
    } finally {
      setGenerandoPdf(false);
    }
  }

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <button onClick={() => navigate('/inspecciones')} className="text-sm text-marca-600 hover:underline dark:text-marca-300">
          ← Volver al listado
        </button>
        <div className="flex gap-2">
          {inspeccion.estado === 'borrador' && (
            <button
              onClick={() => navigate(`/inspecciones/${id}/editar`)}
              className="rounded-lg border border-marca-600 px-3 py-1.5 text-sm font-medium text-marca-700 hover:bg-marca-50 dark:text-marca-200"
            >
              Editar
            </button>
          )}
          <button
            onClick={generarPdf}
            disabled={generandoPdf}
            className="rounded-lg bg-marca-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-marca-700 disabled:opacity-50"
          >
            {generandoPdf ? 'Generando PDF...' : 'Generar PDF'}
          </button>
        </div>
      </div>

      <Tarjeta>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-gray-800 dark:text-gray-100">Inspección N° {inspeccion.id} · {inspeccion.sector}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {formatFechaHora(inspeccion.fecha, inspeccion.hora)} · {TIPOS_INSPECCION_ETIQUETA[inspeccion.tipo]} · Inspector: {inspeccion.inspector_nombre}
            </p>
          </div>
          <span className={`rounded-full px-3 py-1 text-xs font-medium ${INFO_ESTADO_INSPECCION[inspeccion.estado]?.clase}`}>
            {INFO_ESTADO_INSPECCION[inspeccion.estado]?.etiqueta}
          </span>
        </div>
        {inspeccion.observaciones && (
          <p className="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-600 dark:bg-marca-800/50 dark:text-gray-300">
            <span className="font-medium">Observaciones: </span>{inspeccion.observaciones}
          </p>
        )}
        {inspeccion.firma_inspector && (
          <div className="mt-3">
            <p className="mb-1 text-xs font-medium text-gray-500 dark:text-gray-400">Firma del inspector</p>
            <img src={inspeccion.firma_inspector} alt="Firma del inspector" className="h-16 rounded border border-gray-200 bg-white dark:border-marca-700" />
          </div>
        )}
      </Tarjeta>

      <Tarjeta titulo={`Hallazgos registrados (${inspeccion.hallazgos.length})`}>
        {inspeccion.hallazgos.length === 0 ? (
          <p className="py-4 text-center text-sm text-gray-500 dark:text-gray-400">Esta inspección no registró hallazgos.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {inspeccion.hallazgos.map((h) => (
              <div key={h.id} className="flex gap-3 rounded-lg border border-gray-200 p-3 dark:border-marca-700">
                {h.foto_path && (
                  <img src={h.foto_path} alt="Foto del hallazgo" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
                )}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`rounded px-2 py-0.5 text-[11px] font-semibold uppercase ${INFO_RIESGO[h.nivel_riesgo].badge}`}>
                      {INFO_RIESGO[h.nivel_riesgo].etiqueta}
                    </span>
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${INFO_ESTADO_HALLAZGO[h.estado].clase}`}>
                      {INFO_ESTADO_HALLAZGO[h.estado].etiqueta}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-700 dark:text-gray-200">{h.descripcion}</p>
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Responsable: {h.responsable_nombre} · Plazo: {h.plazo_correccion}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Tarjeta>
    </div>
  );
}
