// ============================================================
// PANTALLA A — Dashboard de Accidentes e Incidentes (Módulo 2)
// ============================================================
import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../../utils/api';
import { formatFecha } from '../../utils/fechas';
import { INFO_TIPO_EVENTO, INFO_ESTADO_ACCIDENTE, formatMesCorto } from '../../utils/accidentes';
import Spinner from '../../components/comunes/Spinner';
import Tarjeta from '../../components/comunes/Tarjeta';
import { useAccidentesDashboard } from '../../hooks/useAccidentesDashboard';

export default function DashboardAccidentes() {
  const { datos, cargando, error, recargar } = useAccidentesDashboard();
  const [criticosInspecciones, setCriticosInspecciones] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/dashboard/resumen').then(({ data }) => setCriticosInspecciones(data.hallazgosPorRiesgo?.critico ?? 0));
  }, []);

  if (cargando) return <Spinner texto="Cargando dashboard de accidentes..." />;
  if (error) {
    return (
      <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-700 dark:bg-red-900/20 dark:text-red-300">
        Ocurrió un error al cargar el dashboard: {error}
        <button onClick={recargar} className="ml-3 underline">Reintentar</button>
      </div>
    );
  }

  const tarjetas = [
    { etiqueta: 'Accidentes', valor: datos.totalAccidentes, color: 'text-red-600 dark:text-red-300' },
    { etiqueta: 'Incidentes', valor: datos.totalIncidentes, color: 'text-orange-600 dark:text-orange-300' },
    { etiqueta: 'Casi accidentes', valor: datos.totalCasiAccidentes, color: 'text-yellow-600 dark:text-yellow-400' },
    { etiqueta: 'Días perdidos', valor: datos.diasPerdidos, color: 'text-gray-700 dark:text-gray-200' },
    { etiqueta: 'Tasa accidentabilidad', valor: `${datos.tasaAccidentabilidad}%`, color: 'text-marca-700 dark:text-marca-200' },
    { etiqueta: 'Índice de frecuencia', valor: datos.indiceFrecuencia, color: 'text-marca-700 dark:text-marca-200' },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">🚨 Dashboard de Accidentes e Incidentes</h1>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => navigate('/accidentes/nuevo')} className="rounded-lg bg-marca-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-marca-700">
            + Registrar evento
          </button>
          <button onClick={() => navigate('/accidentes/listado')} className="rounded-lg border border-marca-600 px-3 py-1.5 text-sm font-medium text-marca-700 hover:bg-marca-50 dark:text-marca-200">
            Listado
          </button>
          <button onClick={() => navigate('/accidentes/estadisticas')} className="rounded-lg border border-marca-600 px-3 py-1.5 text-sm font-medium text-marca-700 hover:bg-marca-50 dark:text-marca-200">
            Estadísticas DS 67
          </button>
          <button onClick={() => navigate('/accidentes/diat')} className="rounded-lg border border-marca-600 px-3 py-1.5 text-sm font-medium text-marca-700 hover:bg-marca-50 dark:text-marca-200">
            Generar DIAT
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {tarjetas.map((t) => (
          <div key={t.etiqueta} className="rounded-xl bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.1),0_4px_12px_rgba(0,0,0,0.05)] dark:bg-marca-800/40">
            <p className={`text-2xl font-bold ${t.color}`}>{t.valor}</p>
            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{t.etiqueta}</p>
          </div>
        ))}
      </div>

      {criticosInspecciones !== null && (
        <div className="flex items-center justify-between rounded-xl bg-white p-3 shadow-[0_1px_3px_rgba(0,0,0,0.1),0_4px_12px_rgba(0,0,0,0.05)] dark:bg-marca-800/40">
          <div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
              Hallazgos críticos abiertos (Inspecciones): <span className="font-bold text-red-600 dark:text-red-300">{criticosInspecciones}</span>
            </p>
          </div>
          <Link to="/hallazgos" className="text-sm font-medium text-marca-500 hover:text-marca-900 dark:text-marca-300">
            Ver hallazgos →
          </Link>
        </div>
      )}

      <Tarjeta titulo="Accidentes e incidentes por mes (últimos 6 meses)">
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={datos.tendenciaMensual} margin={{ left: 0, right: 10, top: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
              <XAxis dataKey="mes" tickFormatter={formatMesCorto} tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip labelFormatter={formatMesCorto} />
              <Legend />
              <Line type="monotone" dataKey="accidentes" name="Accidentes" stroke="#ef4444" strokeWidth={2} />
              <Line type="monotone" dataKey="incidentes" name="Incidentes" stroke="#f97316" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Tarjeta>

      <Tarjeta titulo="Últimos 5 eventos registrados">
        {datos.ultimosEventos.length === 0 ? (
          <p className="py-4 text-center text-sm text-gray-500 dark:text-gray-400">Aún no hay eventos registrados.</p>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-marca-800">
            {datos.ultimosEventos.map((evento) => (
              <li key={evento.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${INFO_TIPO_EVENTO[evento.tipo_evento].badge}`}>
                      {INFO_TIPO_EVENTO[evento.tipo_evento].icono} {INFO_TIPO_EVENTO[evento.tipo_evento].etiqueta}
                    </span>
                    <span className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${INFO_ESTADO_ACCIDENTE[evento.estado]?.clase}`}>
                      {INFO_ESTADO_ACCIDENTE[evento.estado]?.etiqueta}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm text-gray-700 dark:text-gray-200">
                    {evento.trabajador_nombre} · {evento.sector_ocurrencia}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{formatFecha(evento.fecha)} {evento.hora}</p>
                </div>
                <button
                  onClick={() => navigate(`/accidentes/${evento.id}/investigacion`)}
                  className="shrink-0 rounded-lg border border-marca-600 px-3 py-1.5 text-xs font-medium text-marca-700 hover:bg-marca-50 dark:text-marca-200"
                >
                  Ver detalle
                </button>
              </li>
            ))}
          </ul>
        )}
      </Tarjeta>
    </div>
  );
}
