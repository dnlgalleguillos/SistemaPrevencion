import { useEffect, useState } from 'react';
import ObjetivosSSTSGI from './ObjetivosSSTSGI';
import GestionContratistas from './GestionContratistas';

const TABS = [
  { id: 'dashboard',    label: '📊 Dashboard',         desc: 'Resumen SST' },
  { id: 'objetivos',    label: '🎯 Objetivos SST',      desc: 'Cláusula 6.2' },
  { id: 'contratistas', label: '🏗 Contratistas',       desc: 'Cláusula 8.1.4' },
];

function DashboardSST({ resumen }) {
  if (!resumen) return <p style={{ color: '#94a3b8', fontSize: 13 }}>Cargando dashboard...</p>;

  const objSstMap = {};
  (resumen.objSstPorEstado || []).forEach(({ estado, total }) => { objSstMap[estado] = total; });
  const totalObj = resumen.totalObjetivosSst || 0;
  const objCompletados = objSstMap['Completado'] || 0;
  const pctObjCumplidos = totalObj > 0 ? Math.round((objCompletados / totalObj) * 100) : 0;

  const stats = [
    { label: 'Objetivos SST',     val: totalObj,                             sub: 'definidos',        color: '#7c2d12', bg: '#fff7ed' },
    { label: 'Completados',        val: objCompletados,                       sub: 'metas logradas',   color: '#16a34a', bg: '#dcfce7' },
    { label: 'En progreso',        val: objSstMap['En progreso'] || 0,        sub: 'en ejecución',     color: '#1d4ed8', bg: '#eff6ff' },
    { label: 'Contratistas',       val: resumen.totalContratistas || 0,       sub: 'empresas externas', color: '#92400e', bg: '#fffbeb' },
    { label: 'Contratistas aptos', val: resumen.contratistasAprobados || 0,   sub: 'habilitados',      color: '#16a34a', bg: '#dcfce7' },
  ];

  return (
    <div>
      {/* Stats */}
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
        {/* Objetivos SST por estado */}
        <div style={{ backgroundColor: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 12, padding: 20 }}>
          <h4 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 800, color: '#1e293b' }}>Estado Objetivos SST</h4>
          {[
            { est: 'No iniciado', color: '#64748b', bg: '#f1f5f9' },
            { est: 'En progreso', color: '#1d4ed8', bg: '#eff6ff' },
            { est: 'Completado',  color: '#16a34a', bg: '#dcfce7' },
            { est: 'Vencido',     color: '#dc2626', bg: '#fee2e2' },
          ].map(({ est, color, bg }) => {
            const cnt = objSstMap[est] || 0;
            const pct = totalObj > 0 ? (cnt / totalObj) * 100 : 0;
            return (
              <div key={est} style={{ marginBottom: 10 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#475569' }}>{est}</span>
                  <span style={{ fontSize: 12, fontWeight: 800, color }}>{cnt}</span>
                </div>
                <div style={{ height: 8, backgroundColor: '#f1f5f9', borderRadius: 99 }}>
                  <div style={{ height: '100%', width: `${pct}%`, backgroundColor: color, borderRadius: 99 }} />
                </div>
              </div>
            );
          })}
          <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #f1f5f9', display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, color: '#64748b' }}>Tasa de cumplimiento</span>
            <span style={{ fontSize: 14, fontWeight: 900, color: pctObjCumplidos >= 80 ? '#16a34a' : pctObjCumplidos >= 50 ? '#ca8a04' : '#dc2626' }}>{pctObjCumplidos}%</span>
          </div>
        </div>

        {/* Cláusulas ISO 45001 */}
        <div style={{ backgroundColor: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 12, padding: 20 }}>
          <h4 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 800, color: '#1e293b' }}>Cláusulas ISO 45001:2018</h4>
          {[
            { cl: '4.1/4.2', desc: 'Contexto y partes interesadas',    done: true  },
            { cl: '5.4',     desc: 'Participación y consulta (CPHS)',   done: true  },
            { cl: '6.1',     desc: 'Identificación de peligros (IPER)', done: true  },
            { cl: '6.2',     desc: 'Objetivos y planificación SST',     done: true  },
            { cl: '7.2',     desc: 'Competencia y capacitación',        done: true  },
            { cl: '8.1',     desc: 'Controles operacionales (EPP)',     done: true  },
            { cl: '8.1.4',   desc: 'Gestión de contratistas',           done: true  },
            { cl: '9.1',     desc: 'Seguimiento: accidentes e inspección', done: true },
            { cl: '10.2',    desc: 'No conformidades y CAPA',           done: true  },
            { cl: '9.3',     desc: 'Revisión por la dirección',         done: false },
          ].map(({ cl, desc, done }) => (
            <div key={cl} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 7 }}>
              <span style={{ width: 18, height: 18, borderRadius: '50%', backgroundColor: done ? '#dcfce7' : '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, flexShrink: 0, color: done ? '#16a34a' : '#94a3b8', fontWeight: 800 }}>
                {done ? '✓' : '○'}
              </span>
              <span style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', width: 38, flexShrink: 0 }}>{cl}</span>
              <span style={{ fontSize: 12, color: done ? '#1e293b' : '#94a3b8' }}>{desc}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Módulos existentes SGI-45001 */}
      <div style={{ backgroundColor: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 12, padding: 20, marginTop: 16 }}>
        <h4 style={{ margin: '0 0 14px', fontSize: 14, fontWeight: 800, color: '#1e293b' }}>Módulos SST vinculados al SGI</h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 10 }}>
          {[
            { icono: '🔍', nombre: 'Inspecciones SST', desc: 'Cláusula 8.1 — Controles operacionales', done: true },
            { icono: '🚨', nombre: 'Gestión de Accidentes', desc: 'Cláusula 9.1 — Seguimiento eventos', done: true },
            { icono: '🦺', nombre: 'EPP y Controles', desc: 'Cláusula 8.1 — Equipos de protección', done: true },
            { icono: '🏥', nombre: 'Protocolos MINSAL', desc: 'Cláusula 8.1.1 — PREXOR/TMERT/UV', done: true },
            { icono: '📋', nombre: 'RIOHS y Obligaciones', desc: 'Cláusula 5.3 — Responsabilidades', done: true },
            { icono: '👥', nombre: 'CPHS', desc: 'Cláusula 5.4 — Participación trabajadores', done: true },
            { icono: '📚', nombre: 'Capacitaciones SST', desc: 'Cláusula 7.2 — Competencia', done: true },
            { icono: '⚠️', nombre: 'Matriz IPER', desc: 'Cláusula 6.1 — Identificación peligros', done: true },
          ].map(m => (
            <div key={m.nombre} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '10px 12px', backgroundColor: '#f0fdf4', borderRadius: 10, border: '1px solid #bbf7d0' }}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>{m.icono}</span>
              <div>
                <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#166534' }}>{m.nombre}</p>
                <p style={{ margin: '2px 0 0', fontSize: 10, color: '#4ade80' }}>{m.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function GestionSST() {
  const [tabActivo, setTabActivo] = useState('dashboard');
  const [resumen, setResumen] = useState(null);

  useEffect(() => {
    fetch('/api/sgi/resumen').then(r => r.json()).then(setResumen);
  }, []);

  return (
    <div>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #7c2d12 0%, #b45309 100%)', borderRadius: 14, padding: '20px 24px', marginBottom: 20, color: '#fff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 28 }}>🦺</span>
            <div>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>Seguridad y Salud en el Trabajo</h2>
              <p style={{ margin: '2px 0 0', fontSize: 12, opacity: 0.85 }}>ISO 45001:2018 · Cláusulas 6.2 y 8.1.4 · Mall Calama</p>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: 0, fontSize: 11, opacity: 0.75 }}>Estándar</p>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 800 }}>ISO 45001:2018 / HLS Annex SL</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, backgroundColor: '#f1f5f9', padding: 4, borderRadius: 12, overflowX: 'auto' }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTabActivo(t.id)}
            style={{
              padding: '8px 20px', borderRadius: 9, border: 'none', cursor: 'pointer', whiteSpace: 'nowrap',
              backgroundColor: tabActivo === t.id ? '#fff' : 'transparent',
              color: tabActivo === t.id ? '#7c2d12' : '#64748b',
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
        {tabActivo === 'dashboard'    && <DashboardSST resumen={resumen} />}
        {tabActivo === 'objetivos'    && <ObjetivosSSTSGI />}
        {tabActivo === 'contratistas' && <GestionContratistas />}
      </div>
    </div>
  );
}
