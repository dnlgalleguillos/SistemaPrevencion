import { useEffect, useState } from 'react';
import DashboardSGI from '../../components/SGI/DashboardSGI';
import AnalisisFODA from '../../components/SGI/AnalisisFODA';
import MatrizLegal from '../../components/SGI/MatrizLegal';
import GestionAmbiental from '../../components/SGI/GestionAmbiental';
import GestionCalidad from '../../components/SGI/GestionCalidad';
import GestionSST from '../../components/SGI/GestionSST';
import GestionAuditorias from '../../components/SGI/GestionAuditorias';

const TABS = [
  { id: 'dashboard',  icono: '📊', label: 'Dashboard SGI',     desc: 'Estado general' },
  { id: 'foda',       icono: '🔍', label: 'Análisis FODA',     desc: 'Contexto interno/externo' },
  { id: 'legal',      icono: '⚖️', label: 'Req. Legales',      desc: 'Cláusula 6.1' },
  { id: 'ambiental',  icono: '🌿', label: 'Gest. Ambiental',   desc: 'ISO 14001' },
  { id: 'calidad',    icono: '🏆', label: 'Gest. Calidad',     desc: 'ISO 9001' },
  { id: 'sst',        icono: '🦺', label: 'ISO 45001 SST',     desc: 'Objetivos y contratistas' },
  { id: 'auditorias', icono: '📋', label: 'Auditorías SGI',    desc: 'Cláusula 9.2 / 9.3' },
];

export default function GestionSGI() {
  const [tabActivo, setTabActivo] = useState('dashboard');
  const [resumen, setResumen] = useState(null);

  useEffect(() => {
    fetch('/api/sgi/resumen')
      .then(r => r.json())
      .then(setResumen)
      .catch(() => {});
  }, [tabActivo]);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 16px 40px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b', margin: 0 }}>
            🏅 Sistema de Gestión Integrado
          </h1>
          <p style={{ fontSize: 13, color: '#64748b', margin: '4px 0 0 0' }}>
            SGI · ISO 9001 · ISO 14001 · ISO 45001 · Empresa Retail Calama · Región de Antofagasta
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {['ISO 9001', 'ISO 14001', 'ISO 45001'].map((n, i) => (
            <span key={n} style={{
              padding: '5px 12px', borderRadius: 99, fontSize: 11, fontWeight: 700,
              backgroundColor: ['#eff6ff', '#f0fdf4', '#fffbeb'][i],
              color: ['#1e3a8a', '#166534', '#92400e'][i],
              border: `1px solid ${['#bfdbfe', '#bbf7d0', '#fde68a'][i]}`,
            }}>
              {n}
            </span>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <style>{`@media (max-width: 767px) { .sgi-tab-desc { display: none !important; } }`}</style>
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${TABS.length}, 1fr)`,
        gap: 0,
        marginBottom: 24,
        backgroundColor: '#f1f5f9',
        borderRadius: 12,
        padding: 4,
        overflowX: 'auto',
      }}>
        {TABS.map((tab) => {
          const activo = tabActivo === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setTabActivo(tab.id)}
              style={{
                width: '100%', minWidth: 100, padding: '10px 6px', borderRadius: 9, border: 'none',
                backgroundColor: activo ? '#fff' : 'transparent',
                color: activo ? '#1e3a8a' : '#64748b',
                cursor: 'pointer',
                boxShadow: activo ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                transition: 'all 0.15s ease',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3,
              }}
            >
              <span style={{ fontSize: 17, lineHeight: 1 }}>{tab.icono}</span>
              <span style={{ fontSize: 12, fontWeight: activo ? 700 : 600, whiteSpace: 'nowrap', lineHeight: 1.2 }}>{tab.label}</span>
              <span className="sgi-tab-desc" style={{ fontSize: 10, fontWeight: 400, color: activo ? '#1e3a8a' : '#94a3b8', whiteSpace: 'nowrap', opacity: 0.9 }}>{tab.desc}</span>
            </button>
          );
        })}
      </div>

      {/* Contenido */}
      <div style={{
        backgroundColor: '#fff', borderRadius: 14, padding: 24,
        border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
      }}>
        {tabActivo === 'dashboard'  && <DashboardSGI resumen={resumen} />}
        {tabActivo === 'foda'       && <AnalisisFODA />}
        {tabActivo === 'legal'      && <MatrizLegal />}
        {tabActivo === 'ambiental'  && <GestionAmbiental />}
        {tabActivo === 'calidad'    && <GestionCalidad />}
        {tabActivo === 'sst'        && <GestionSST />}
        {tabActivo === 'auditorias' && <GestionAuditorias />}
      </div>
    </div>
  );
}
