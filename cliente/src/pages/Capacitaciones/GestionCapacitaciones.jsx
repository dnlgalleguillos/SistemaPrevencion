import { useState } from 'react';
import DashboardCapacitaciones from '../../components/Capacitaciones/DashboardCapacitaciones';
import ListadoCapacitaciones from '../../components/Capacitaciones/ListadoCapacitaciones';
import PlanAnualCap from '../../components/Capacitaciones/PlanAnualCap';
import TablaParticipantes from '../../components/Capacitaciones/TablaParticipantes';

const TABS = [
  { id:'dashboard',    label:'📊 Dashboard',     desc:'KPIs y cumplimiento' },
  { id:'listado',      label:'📋 Capacitaciones', desc:'Registro y detalle' },
  { id:'plan',         label:'📅 Plan Anual',     desc:'Vista por mes' },
  { id:'participantes',label:'👥 Participantes',  desc:'Gestión de personas' },
];

export default function GestionCapacitaciones() {
  const [tab, setTab] = useState('dashboard');

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px 40px' }}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', gap:16, marginBottom:24, flexWrap:'wrap' }}>
        <div style={{ flex:1 }}>
          <h1 style={{ fontSize:22, fontWeight:800, color:'#1e293b', margin:0 }}>
            🎓 Gestión de Capacitaciones
          </h1>
          <p style={{ fontSize:13, color:'#64748b', margin:'4px 0 0' }}>
            Plan de capacitación · DS N°40 · Ley 16.744 · Empresa Retail Calama
          </p>
        </div>
        <div style={{ display:'flex', gap:8, alignItems:'center', flexWrap:'wrap' }}>
          <span style={{
            padding:'5px 12px', borderRadius:99, fontSize:12, fontWeight:700,
            backgroundColor:'#1e3a8a', color:'#fff',
          }}>
            Plan SST 2026
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display:'flex', gap:2, marginBottom:24,
        backgroundColor:'#f1f5f9', borderRadius:12, padding:4,
        overflowX:'auto',
      }}>
        {TABS.map(t => {
          const activo = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex:1, minWidth:120, padding:'10px 12px', borderRadius:9, border:'none',
                backgroundColor: activo ? '#fff' : 'transparent',
                color: activo ? '#1e3a8a' : '#64748b',
                fontWeight: activo ? 700 : 500, fontSize:13, cursor:'pointer',
                boxShadow: activo ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                transition:'all 0.15s ease',
                display:'flex', flexDirection:'column', alignItems:'center', gap:2,
                whiteSpace:'nowrap',
              }}
            >
              <span>{t.label}</span>
              <span style={{ fontSize:10, fontWeight:400, opacity:0.7 }}>{t.desc}</span>
            </button>
          );
        })}
      </div>

      {/* Contenido */}
      <div style={{
        backgroundColor:'#fff', borderRadius:14, padding:24,
        border:'1px solid #e2e8f0', boxShadow:'0 2px 8px rgba(0,0,0,0.05)',
      }}>
        {tab === 'dashboard'     && <DashboardCapacitaciones año={2026} />}
        {tab === 'listado'       && <ListadoCapacitaciones año={2026} />}
        {tab === 'plan'          && <PlanAnualCap />}
        {tab === 'participantes' && <TablaParticipantes />}
      </div>
    </div>
  );
}
