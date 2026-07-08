import { useEffect, useState } from 'react';
import AuditoriasInternas from './AuditoriasInternas';
import RevisionDireccion from './RevisionDireccion';

const TABS = [
  { id: 'dashboard',  label: '🏅 SGI Completo',         desc: 'Estado final del sistema' },
  { id: 'auditorias', label: '🔍 Auditorías',            desc: 'Cláusula 9.2' },
  { id: 'revision',   label: '👔 Revisión Dirección',    desc: 'Cláusula 9.3' },
];

const NORMAS_PROGRESO = [
  {
    codigo: '9001', nombre: 'Calidad', icono: '🏆', color: '#1e3a8a', bg: '#eff6ff', border: '#bfdbfe',
    clausulas: [
      { cl: '4.1/4.2', desc: 'Contexto y partes interesadas', done: true },
      { cl: '6.1',     desc: 'Riesgos y oportunidades (FODA)', done: true },
      { cl: '6.2',     desc: 'Objetivos de calidad', done: true },
      { cl: '8.1',     desc: 'Mapa de procesos y operación', done: true },
      { cl: '9.1',     desc: 'Indicadores KPI', done: true },
      { cl: '9.1.2',   desc: 'Satisfacción del cliente', done: true },
      { cl: '9.2',     desc: 'Auditorías internas', done: true },
      { cl: '9.3',     desc: 'Revisión por la dirección', done: true },
      { cl: '10.2',    desc: 'No conformidades y CAPA', done: true },
    ],
  },
  {
    codigo: '14001', nombre: 'Ambiental', icono: '🌿', color: '#166534', bg: '#f0fdf4', border: '#bbf7d0',
    clausulas: [
      { cl: '4.1/4.2', desc: 'Contexto y partes interesadas', done: true },
      { cl: '6.1.1',   desc: 'Aspectos e impactos ambientales', done: true },
      { cl: '6.1.3',   desc: 'Requisitos legales y otros', done: true },
      { cl: '8.1',     desc: 'Gestión de residuos', done: true },
      { cl: '8.1',     desc: 'Consumo agua, energía y gas', done: true },
      { cl: '9.1',     desc: 'Seguimiento y medición KPI', done: true },
      { cl: '9.2',     desc: 'Auditorías internas', done: true },
      { cl: '9.3',     desc: 'Revisión por la dirección', done: true },
      { cl: '10.2',    desc: 'No conformidades y CAPA', done: true },
    ],
  },
  {
    codigo: '45001', nombre: 'SST', icono: '🦺', color: '#7c2d12', bg: '#fff7ed', border: '#fed7aa',
    clausulas: [
      { cl: '4.1/4.2', desc: 'Contexto y partes interesadas', done: true },
      { cl: '5.4',     desc: 'Participación trabajadores (CPHS)', done: true },
      { cl: '6.1',     desc: 'Identificación de peligros (IPER)', done: true },
      { cl: '6.2',     desc: 'Objetivos y metas SST', done: true },
      { cl: '7.2',     desc: 'Competencia y capacitaciones', done: true },
      { cl: '8.1',     desc: 'Controles operacionales / EPP', done: true },
      { cl: '8.1.4',   desc: 'Gestión de contratistas', done: true },
      { cl: '9.1',     desc: 'Seguimiento: accidentes / inspecciones', done: true },
      { cl: '9.2',     desc: 'Auditorías internas', done: true },
      { cl: '9.3',     desc: 'Revisión por la dirección', done: true },
      { cl: '10.2',    desc: 'No conformidades y CAPA', done: true },
    ],
  },
];

function DashboardFinal({ resumen }) {
  const audMap = {};
  (resumen?.audPorEstado || []).forEach(({ estado, total }) => { audMap[estado] = total; });

  const stats = [
    { label: 'Auditorías SGI',      val: resumen?.totalAuditorias || 0,  sub: 'internas y externas', color: '#7c3aed', bg: '#f5f3ff' },
    { label: 'Auditorías completadas', val: audMap['Completada'] || 0,   sub: 'finalizadas',         color: '#16a34a', bg: '#dcfce7' },
    { label: 'Revisiones Dirección', val: resumen?.totalRevisiones || 0, sub: 'ciclos revisados',    color: '#1d4ed8', bg: '#eff6ff' },
    { label: 'Última revisión',      val: resumen?.ultimaRevision || '—', sub: 'fecha',              color: '#0891b2', bg: '#ecfeff' },
  ];

  return (
    <div>
      {/* Banner final SGI */}
      <div style={{ background: 'linear-gradient(135deg, #1e293b 0%, #334155 50%, #475569 100%)', borderRadius: 14, padding: '24px 28px', color: '#fff', marginBottom: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 8 }}>
              {['🏆', '🌿', '🦺'].map(i => <span key={i} style={{ fontSize: 24 }}>{i}</span>)}
            </div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 900 }}>SGI Completo — Empresa Retail Calama</h2>
            <p style={{ margin: '6px 0 0', opacity: 0.8, fontSize: 13 }}>
              Sistema de Gestión Integrado · ISO 9001 + 14001 + 45001 · 6 Fases implementadas · Ciclo PDCA cerrado
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {['ISO 9001 ✓', 'ISO 14001 ✓', 'ISO 45001 ✓'].map(n => (
              <span key={n} style={{ backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 99, padding: '5px 12px', fontSize: 12, fontWeight: 700, border: '1px solid rgba(255,255,255,0.25)' }}>{n}</span>
            ))}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8, marginTop: 20 }}>
          {[
            { f: 1, label: 'Contexto y PI' },
            { f: 2, label: 'Req. Legales' },
            { f: 3, label: 'ISO 14001' },
            { f: 4, label: 'ISO 9001' },
            { f: 5, label: 'ISO 45001' },
            { f: 6, label: 'Auditorías' },
          ].map(({ f, label }) => (
            <div key={f} style={{ textAlign: 'center', padding: '8px 4px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 8, border: '1px solid rgba(255,255,255,0.2)' }}>
              <span style={{ display: 'block', fontSize: 16, fontWeight: 900, color: '#4ade80' }}>✓</span>
              <span style={{ fontSize: 9, opacity: 0.85, display: 'block', marginTop: 2 }}>F{f}: {label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Stats auditorías */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 24 }}>
        {stats.map(s => (
          <div key={s.label} style={{ backgroundColor: s.bg, borderRadius: 12, padding: '16px 18px' }}>
            <p style={{ margin: 0, fontSize: s.label === 'Última revisión' ? 16 : 26, fontWeight: 900, color: s.color }}>{s.val}</p>
            <p style={{ margin: '4px 0 2px', fontSize: 13, fontWeight: 700, color: s.color }}>{s.label}</p>
            <p style={{ margin: 0, fontSize: 11, color: s.color, opacity: 0.7 }}>{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Cobertura por norma */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        {NORMAS_PROGRESO.map(n => {
          const done = n.clausulas.filter(c => c.done).length;
          const pct = Math.round((done / n.clausulas.length) * 100);
          return (
            <div key={n.codigo} style={{ backgroundColor: n.bg, border: `1.5px solid ${n.border}`, borderRadius: 14, padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div style={{ display: 'flex', align: 'center', gap: 8 }}>
                  <span style={{ fontSize: 22 }}>{n.icono}</span>
                  <div>
                    <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: n.color, textTransform: 'uppercase' }}>ISO {n.codigo}:2015/2018</p>
                    <p style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#1e293b' }}>Gestión {n.nombre}</p>
                  </div>
                </div>
                <span style={{ backgroundColor: n.color, color: '#fff', borderRadius: 99, padding: '4px 10px', fontSize: 13, fontWeight: 900 }}>{pct}%</span>
              </div>
              <div style={{ backgroundColor: n.border, borderRadius: 99, height: 6, marginBottom: 12 }}>
                <div style={{ width: `${pct}%`, height: '100%', borderRadius: 99, backgroundColor: n.color }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                {n.clausulas.map(c => (
                  <div key={c.cl} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11 }}>
                    <span style={{ color: '#16a34a', fontWeight: 800, fontSize: 12 }}>✓</span>
                    <span style={{ color: n.color, fontWeight: 700, width: 36, flexShrink: 0 }}>{c.cl}</span>
                    <span style={{ color: '#475569' }}>{c.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function GestionAuditorias() {
  const [tabActivo, setTabActivo] = useState('dashboard');
  const [resumen, setResumen] = useState(null);

  useEffect(() => {
    fetch('/api/sgi/resumen').then(r => r.json()).then(setResumen);
  }, []);

  return (
    <div>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)', borderRadius: 14, padding: '20px 24px', marginBottom: 20, color: '#fff' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 28 }}>🔍</span>
            <div>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>Auditorías y Revisión por la Dirección</h2>
              <p style={{ margin: '2px 0 0', fontSize: 12, opacity: 0.85 }}>ISO 9001 / 14001 / 45001 · Cláusulas 9.2 y 9.3 · Fase final del SGI</p>
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: 0, fontSize: 11, opacity: 0.75 }}>Ciclo</p>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 800 }}>PDCA — Check & Act</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 20, backgroundColor: '#f1f5f9', padding: 4, borderRadius: 12 }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTabActivo(t.id)}
            style={{
              flex: 1, padding: '8px 16px', borderRadius: 9, border: 'none', cursor: 'pointer',
              backgroundColor: tabActivo === t.id ? '#fff' : 'transparent',
              color: tabActivo === t.id ? '#7c3aed' : '#64748b',
              fontWeight: tabActivo === t.id ? 800 : 500,
              fontSize: 12,
              boxShadow: tabActivo === t.id ? '0 1px 4px rgba(0,0,0,0.12)' : 'none',
              transition: 'all 0.15s',
            }}>
            {t.label}
          </button>
        ))}
      </div>

      <div>
        {tabActivo === 'dashboard'  && <DashboardFinal resumen={resumen} />}
        {tabActivo === 'auditorias' && <AuditoriasInternas />}
        {tabActivo === 'revision'   && <RevisionDireccion />}
      </div>
    </div>
  );
}
