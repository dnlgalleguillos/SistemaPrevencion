import { useState } from 'react';
import DashboardCPHS from '../../components/CPHS/DashboardCPHS';
import TablaIntegrantes from '../../components/CPHS/TablaIntegrantes';
import ListadoActas from '../../components/CPHS/ListadoActas';
import SeguimientoAcuerdos from '../../components/CPHS/SeguimientoAcuerdos';
import ProgramaAnual from '../../components/CPHS/ProgramaAnual';

const TABS = [
  { id: 'dashboard',   label: '📊 Dashboard CPHS',     desc: 'Métricas y calendario' },
  { id: 'integrantes', label: '👥 Integrantes',          desc: 'Empresa y trabajadores' },
  { id: 'actas',       label: '📋 Actas de Reunión',     desc: 'Historial y nueva acta' },
  { id: 'acuerdos',   label: '✅ Seguimiento Acuerdos', desc: 'Estado y plazos' },
  { id: 'programa',   label: '📅 Programa Anual',       desc: 'Actividades 2026' },
];

export default function GestionCPHS() {
  const [tabActivo, setTabActivo] = useState('dashboard');
  const [nuevaActa, setNuevaActa] = useState(false);

  const handleNuevaActa = () => {
    setTabActivo('actas');
    setNuevaActa(true);
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 16px 40px' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b', margin: 0 }}>
            👥 Comité Paritario de Higiene y Seguridad
          </h1>
          <p style={{ fontSize: 13, color: '#64748b', margin: '4px 0 0 0' }}>
            CPHS · Ley 16.744 · DS N°54 · Empresa Retail Calama
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{
            padding: '5px 12px', borderRadius: 99, fontSize: 12, fontWeight: 700,
            backgroundColor: '#1e3a8a', color: '#fff',
          }}>
            Obligatorio +25 trabajadores
          </span>
          <button
            onClick={handleNuevaActa}
            style={{
              padding: '8px 18px', borderRadius: 9, border: 'none',
              backgroundColor: '#1e3a8a', color: '#fff',
              fontSize: 13, fontWeight: 700, cursor: 'pointer',
              boxShadow: '0 2px 8px rgba(30,58,138,0.3)',
              transition: 'transform 0.1s ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-1px)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; }}
          >
            + Nueva Acta
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: 2, marginBottom: 24,
        backgroundColor: '#f1f5f9', borderRadius: 12, padding: 4,
        overflowX: 'auto',
      }}>
        {TABS.map((tab) => {
          const activo = tabActivo === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setTabActivo(tab.id)}
              style={{
                flex: 1, minWidth: 120, padding: '10px 12px', borderRadius: 9, border: 'none',
                backgroundColor: activo ? '#fff' : 'transparent',
                color: activo ? '#1e3a8a' : '#64748b',
                fontWeight: activo ? 700 : 500, fontSize: 13, cursor: 'pointer',
                boxShadow: activo ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                transition: 'all 0.15s ease',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                whiteSpace: 'nowrap',
              }}
            >
              <span>{tab.label}</span>
              <span style={{ fontSize: 10, fontWeight: 400, opacity: 0.7 }}>{tab.desc}</span>
            </button>
          );
        })}
      </div>

      {/* Contenido */}
      <div style={{
        backgroundColor: '#fff', borderRadius: 14, padding: 24,
        border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
      }}>
        {tabActivo === 'dashboard' && (
          <DashboardCPHS onVerActa={(mes) => setTabActivo('actas')} />
        )}
        {tabActivo === 'integrantes' && <TablaIntegrantes />}
        {tabActivo === 'actas' && (
          <ListadoActas
            nuevaActa={nuevaActa}
            onNuevaActaUsada={() => setNuevaActa(false)}
          />
        )}
        {tabActivo === 'acuerdos' && <SeguimientoAcuerdos />}
        {tabActivo === 'programa' && <ProgramaAnual />}
      </div>
    </div>
  );
}
