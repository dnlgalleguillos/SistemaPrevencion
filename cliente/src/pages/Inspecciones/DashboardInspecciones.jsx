import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Cell,
} from 'recharts';
import Tarjeta from '../../components/comunes/Tarjeta';
import TarjetasRiesgo from '../../components/dashboard/TarjetasRiesgo';
import DonutHallazgosSector from '../../components/Inspecciones/DonutHallazgosSector';
import HallazgosAntiguos from '../../components/dashboard/HallazgosAntiguos';
import ProximasInspecciones from '../../components/dashboard/ProximasInspecciones';
import { useDashboard } from '../../hooks/useDashboard';

const TIPO_LABEL = {
  planeada: 'Planeada',
  no_planeada: 'No planeada',
  seguimiento: 'Seguimiento',
};

const MESES_CORTOS = {
  '01': 'Ene', '02': 'Feb', '03': 'Mar', '04': 'Abr', '05': 'May', '06': 'Jun',
  '07': 'Jul', '08': 'Ago', '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dic',
};

const COLORES_TIPO = ['#1e3a8a', '#0369a1', '#0e7490'];
const COLORES_INSPECTOR = ['#1e3a8a', '#1d4ed8', '#2563eb', '#3b82f6', '#60a5fa', '#93c5fd'];

function KpiCard({ valor, label, sub, color = '#1e3a8a', onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        backgroundColor: '#fff', borderRadius: 10, border: '1px solid #e2e8f0',
        padding: '14px 18px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
        borderTop: `3px solid ${color}`, cursor: onClick ? 'pointer' : 'default',
        transition: 'box-shadow 0.15s',
      }}
      onMouseEnter={(e) => onClick && (e.currentTarget.style.boxShadow = '0 3px 8px rgba(0,0,0,0.12)')}
      onMouseLeave={(e) => (e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.06)')}
    >
      <p style={{ margin: 0, fontSize: 28, fontWeight: 800, color, lineHeight: 1 }}>{valor}</p>
      <p style={{ margin: '4px 0 0', fontSize: 12, fontWeight: 600, color: '#475569' }}>{label}</p>
      {sub && <p style={{ margin: '2px 0 0', fontSize: 11, color: '#94a3b8' }}>{sub}</p>}
    </div>
  );
}

export default function DashboardInspecciones() {
  const [resumen, setResumen] = useState(null);
  const { datos } = useDashboard();
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/inspecciones/dashboard-resumen')
      .then((r) => r.json())
      .then(setResumen)
      .catch(() => {});
  }, []);

  // Totales desde porEstado
  const toMap = (arr, key = 'estado') => arr
    ? Object.fromEntries(arr.map((r) => [r[key], r.n]))
    : {};

  const estadoMap = toMap(resumen?.porEstado);
  const totalFinalizadas = estadoMap['finalizada'] || 0;
  const totalProgramadas = estadoMap['programada'] || 0;
  const totalBorradores  = estadoMap['borrador']   || 0;
  const totalGeneral     = Object.values(estadoMap).reduce((a, b) => a + b, 0);

  const tendenciaConLabel = (resumen?.tendencia || []).map((r) => ({
    ...r,
    label: MESES_CORTOS[r.mes.slice(5)] || r.mes,
  }));

  const porTipoConLabel = (resumen?.porTipo || []).map((r) => ({
    ...r,
    label: TIPO_LABEL[r.tipo] || r.tipo,
  }));

  const hallazgosMap = toMap(resumen?.hallazgosEstado);
  const hallAbiertos   = (hallazgosMap['abierto'] || 0) + (hallazgosMap['en_proceso'] || 0);
  const hallCerrados   = hallazgosMap['cerrado'] || 0;
  const hallTotal      = hallAbiertos + hallCerrados;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
        <KpiCard
          valor={totalGeneral}
          label="Total inspecciones"
          sub="Todas las registradas"
          color="#1e3a8a"
        />
        <KpiCard
          valor={resumen?.resumenMes.realizadas ?? '—'}
          label="Finalizadas este mes"
          sub={`${totalFinalizadas} en total`}
          color="#15803d"
        />
        <KpiCard
          valor={resumen?.resumenMes.programadas ?? '—'}
          label="Programadas este mes"
          sub={`${totalProgramadas} en total`}
          color="#0369a1"
        />
        <KpiCard
          valor={totalBorradores}
          label="En borrador"
          sub="Sin finalizar"
          color="#b45309"
          onClick={() => navigate('/inspecciones', { state: { tab: 2 } })}
        />
        <KpiCard
          valor={resumen?.vencidos ?? '—'}
          label="Hallazgos vencidos"
          sub="Sin cerrar en plazo"
          color={resumen?.vencidos > 0 ? '#dc2626' : '#15803d'}
          onClick={() => navigate('/inspecciones', { state: { tab: 3 } })}
        />
      </div>

      {/* Gráfico tendencia + por tipo */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

        <Tarjeta titulo="Inspecciones finalizadas — últimos 6 meses">
          {tendenciaConLabel.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={tendenciaConLabel} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }} />
                <Bar dataKey="n" name="Inspecciones" radius={[4, 4, 0, 0]}>
                  {tendenciaConLabel.map((_, i) => (
                    <Cell key={i} fill={i === tendenciaConLabel.length - 1 ? '#1e3a8a' : '#93c5fd'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <p style={{ color: '#94a3b8', fontSize: 13 }}>Sin datos</p>
          )}
        </Tarjeta>

        <Tarjeta titulo="Por tipo de inspección">
          {porTipoConLabel.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 4 }}>
              {porTipoConLabel.map((t, i) => {
                const pct = totalFinalizadas > 0 ? Math.round((t.n / totalFinalizadas) * 100) : 0;
                return (
                  <div key={t.tipo}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 12, color: '#475569', fontWeight: 600 }}>{t.label}</span>
                      <span style={{ fontSize: 12, color: '#1e3a8a', fontWeight: 700 }}>{t.n} ({pct}%)</span>
                    </div>
                    <div style={{ height: 8, backgroundColor: '#f1f5f9', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', width: `${pct}%`, borderRadius: 4,
                        backgroundColor: COLORES_TIPO[i] || '#1e3a8a',
                        transition: 'width 0.4s ease',
                      }} />
                    </div>
                  </div>
                );
              })}
              {porTipoConLabel.length === 0 && (
                <p style={{ color: '#94a3b8', fontSize: 13 }}>Sin inspecciones finalizadas</p>
              )}
            </div>
          ) : (
            <p style={{ color: '#94a3b8', fontSize: 13 }}>Sin datos</p>
          )}
        </Tarjeta>

      </div>

      {/* Por inspector */}
      {resumen?.porInspector?.length > 0 && (
        <Tarjeta titulo="Inspecciones por inspector">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 10 }}>
            {resumen.porInspector.map((item, i) => {
              const pct = totalFinalizadas > 0 ? Math.round((item.n / totalFinalizadas) * 100) : 0;
              return (
                <div key={item.inspector} style={{
                  backgroundColor: '#f8fafc', borderRadius: 8, padding: '10px 14px',
                  borderLeft: `3px solid ${COLORES_INSPECTOR[i] || '#94a3b8'}`,
                }}>
                  <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#1e293b' }}>{item.inspector}</p>
                  <p style={{ margin: '4px 0 0', fontSize: 20, fontWeight: 800, color: COLORES_INSPECTOR[i] || '#64748b' }}>
                    {item.n}
                    <span style={{ fontSize: 11, fontWeight: 500, color: '#94a3b8', marginLeft: 6 }}>({pct}%)</span>
                  </p>
                </div>
              );
            })}
          </div>
        </Tarjeta>
      )}

      {/* Estado hallazgos + próximas */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

        <Tarjeta titulo="Estado de hallazgos">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, paddingTop: 4 }}>
            {[
              { label: 'Abiertos / En proceso', n: hallAbiertos, color: '#dc2626' },
              { label: 'Cerrados', n: hallCerrados, color: '#15803d' },
            ].map(({ label, n, color }) => {
              const pct = hallTotal > 0 ? Math.round((n / hallTotal) * 100) : 0;
              return (
                <div key={label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                    <span style={{ fontSize: 12, color: '#475569', fontWeight: 600 }}>{label}</span>
                    <span style={{ fontSize: 12, fontWeight: 700, color }}>{n} ({pct}%)</span>
                  </div>
                  <div style={{ height: 8, backgroundColor: '#f1f5f9', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${pct}%`, borderRadius: 4, backgroundColor: color, transition: 'width 0.4s ease' }} />
                  </div>
                </div>
              );
            })}
            <p style={{ margin: '6px 0 0', fontSize: 11, color: '#94a3b8', textAlign: 'right' }}>
              Total: {hallTotal} hallazgo{hallTotal !== 1 ? 's' : ''}
            </p>
          </div>
        </Tarjeta>

        <TarjetasRiesgo porRiesgo={datos?.hallazgosPorRiesgo || { critico: 0, importante: 0, menor: 0 }} />

      </div>

      {/* Donut sector + próximas */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', alignItems: 'stretch', gap: 16 }}>
        <DonutHallazgosSector />
        <ProximasInspecciones />
      </div>

      {/* Hallazgos antiguos */}
      {datos?.hallazgosMasAntiguos && (
        <HallazgosAntiguos hallazgos={datos.hallazgosMasAntiguos} />
      )}

    </div>
  );
}
