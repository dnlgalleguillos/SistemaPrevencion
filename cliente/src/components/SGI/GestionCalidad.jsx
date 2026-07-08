import { useEffect, useState } from 'react';
import MapaProcesos from './MapaProcesos';
import IndicadoresKPI from './IndicadoresKPI';
import NoConformidades from './NoConformidades';
import SatisfaccionCliente from './SatisfaccionCliente';

const TABS = [
  { id: 'dashboard',    label: '📊 Dashboard',         desc: 'Resumen calidad' },
  { id: 'procesos',     label: '🗺 Mapa de Procesos',   desc: 'Cláusula 4.4' },
  { id: 'kpis',         label: '📈 Indicadores KPI',    desc: 'Cláusula 9.1' },
  { id: 'nc',           label: '⚠️ No Conformidades',   desc: 'Cláusula 10.2 CAPA' },
  { id: 'satisfaccion', label: '😊 Satisfacción',       desc: 'Cláusula 9.1.2' },
];

function DashboardCalidad({ resumen }) {
  if (!resumen) return <p style={{ color: '#94a3b8', fontSize: 13 }}>Cargando dashboard...</p>;

  const ncPorEstado = resumen.ncPorEstado || {};
  const totalNC = resumen.totalNC || 0;
  const totalKpi = resumen.totalKpi || 0;

  const stats = [
    { label: 'Procesos SGI', val: resumen.totalProcesos || 0, sub: 'identificados', color: '#1e3a8a', bg: '#eff6ff' },
    { label: 'KPIs activos', val: totalKpi, sub: 'indicadores', color: '#0891b2', bg: '#ecfeff' },
    { label: 'NC abiertas', val: (ncPorEstado['Abierta'] || 0) + (ncPorEstado['En proceso'] || 0), sub: 'requieren acción', color: '#dc2626', bg: '#fee2e2' },
    { label: 'NC cerradas', val: ncPorEstado['Cerrada'] || 0, sub: `de ${totalNC} totales`, color: '#16a34a', bg: '#dcfce7' },
  ];

  const ncAbiertas = (ncPorEstado['Abierta'] || 0) + (ncPorEstado['En proceso'] || 0);
  const pctCierre = totalNC > 0 ? Math.round(((ncPorEstado['Cerrada'] || 0) / totalNC) * 100) : 0;

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 24 }}>
        {stats.map(s => (
          <div key={s.label} style={{ backgroundColor: s.bg, borderRadius: 12, padding: '16px 18px' }}>
            <p style={{ margin: 0, fontSize: 26, fontWeight: 900, color: s.color }}>{s.val}</p>
            <p style={{ margin: '4px 0 2px', fontSize: 13, fontWeight: 700, color: s.color }}>{s.label}</p>
            <p style={{ margin: 0, fontSize: 11, color: s.color, opacity: 0.7 }}>{s.sub}</p>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* Estado NC */}
        <div style={{ backgroundColor: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 12, padding: 20 }}>
          <h4 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 800, color: '#1e293b' }}>Estado No Conformidades</h4>
          {[
            { est: 'Abierta',    color: '#dc2626', bg: '#fee2e2' },
            { est: 'En proceso', color: '#ca8a04', bg: '#fef9c3' },
            { est: 'Cerrada',    color: '#16a34a', bg: '#dcfce7' },
            { est: 'Vencida',    color: '#64748b', bg: '#f1f5f9' },
          ].map(({ est, color, bg }) => {
            const cnt = ncPorEstado[est] || 0;
            const pct = totalNC > 0 ? (cnt / totalNC) * 100 : 0;
            return (
              <div key={est} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#475569' }}>{est}</span>
                  <span style={{ fontSize: 12, fontWeight: 800, color }}>{cnt}</span>
                </div>
                <div style={{ height: 8, backgroundColor: '#f1f5f9', borderRadius: 99 }}>
                  <div style={{ height: '100%', width: `${pct}%`, backgroundColor: color, borderRadius: 99, transition: 'width 0.5s' }} />
                </div>
              </div>
            );
          })}
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, color: '#64748b' }}>Tasa de cierre</span>
            <span style={{ fontSize: 14, fontWeight: 900, color: pctCierre >= 80 ? '#16a34a' : pctCierre >= 50 ? '#ca8a04' : '#dc2626' }}>{pctCierre}%</span>
          </div>
        </div>

        {/* Requisitos ISO 9001 */}
        <div style={{ backgroundColor: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 12, padding: 20 }}>
          <h4 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 800, color: '#1e293b' }}>Cláusulas ISO 9001:2015</h4>
          {[
            { cl: '4.4', desc: 'Mapa de procesos',              done: true  },
            { cl: '6.1', desc: 'Acciones para abordar riesgos', done: true  },
            { cl: '8.1', desc: 'Planificación operacional',     done: true  },
            { cl: '9.1', desc: 'Seguimiento y medición (KPI)',  done: true  },
            { cl: '9.1.2', desc: 'Satisfacción del cliente',    done: true  },
            { cl: '10.2', desc: 'No conformidad y AC (CAPA)',   done: true  },
            { cl: '9.3', desc: 'Revisión por la dirección',     done: false },
            { cl: '7.2', desc: 'Competencia y formación',       done: false },
          ].map(({ cl, desc, done }) => (
            <div key={cl} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <span style={{ width: 18, height: 18, borderRadius: '50%', backgroundColor: done ? '#dcfce7' : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, flexShrink: 0, color: done ? '#16a34a' : '#94a3b8', fontWeight: 800 }}>
                {done ? '✓' : '○'}
              </span>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', width: 30, flexShrink: 0 }}>{cl}</span>
              <span style={{ fontSize: 12, color: done ? '#1e293b' : '#94a3b8' }}>{desc}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function GestionCalidad() {
  const [tabActivo, setTabActivo] = useState('dashboard');
  const [resumen, setResumen] = useState(null);

  useEffect(() => {
    fetch('/api/sgi/resumen').then(r => r.json()).then(setResumen);
  }, []);

  return (
    <div>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 100%)', borderRadius: 14, padding: '20px 24px', marginBottom: 20, color: '#fff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <span style={{ fontSize: 28 }}>🏆</span>
              <div>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>Gestión de Calidad</h2>
                <p style={{ margin: '2px 0 0', fontSize: 12, opacity: 0.85 }}>ISO 9001:2015 · Cláusulas 4.4, 9.1, 9.1.2, 10.2 · Mall Calama</p>
              </div>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: 0, fontSize: 11, opacity: 0.75 }}>Estándar</p>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 800 }}>ISO 9001:2015 / HLS Annex SL</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, backgroundColor: '#f1f5f9', padding: 4, borderRadius: 12, overflowX: 'auto' }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTabActivo(t.id)}
            style={{
              padding: '8px 16px', borderRadius: 9, border: 'none', cursor: 'pointer', whiteSpace: 'nowrap',
              backgroundColor: tabActivo === t.id ? '#fff' : 'transparent',
              color: tabActivo === t.id ? '#1e3a8a' : '#64748b',
              fontWeight: tabActivo === t.id ? 800 : 500,
              fontSize: 12,
              boxShadow: tabActivo === t.id ? '0 1px 4px rgba(0,0,0,0.12)' : 'none',
              transition: 'all 0.15s',
            }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Contenido */}
      <div>
        {tabActivo === 'dashboard'    && <DashboardCalidad resumen={resumen} />}
        {tabActivo === 'procesos'     && <MapaProcesos />}
        {tabActivo === 'kpis'         && <IndicadoresKPI />}
        {tabActivo === 'nc'           && <NoConformidades />}
        {tabActivo === 'satisfaccion' && <SatisfaccionCliente />}
      </div>
    </div>
  );
}
