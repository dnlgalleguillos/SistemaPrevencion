import { useState } from 'react';
import ChecklistRIOHS from '../../components/RIOHS/ChecklistRIOHS';
import SistemaDocumental from '../../components/RIOHS/SistemaDocumental';

const TABS = [
  { id: 1, label: '📋 RIOHS — Checklist de Cumplimiento' },
  { id: 2, label: '📁 Sistema Documental SST' },
];

export default function GestionRIOHS() {
  const [tabActivo, setTabActivo] = useState(1);

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        marginBottom: 24, flexWrap: 'wrap', gap: 12,
      }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e3a8a', margin: 0 }}>
            RIOHS y Sistema Documental SST
          </h1>
          <p style={{ fontSize: 14, color: '#6b7280', margin: '4px 0 0' }}>
            Reglamento Interno de Orden, Higiene y Seguridad · Empresa Retail Calama
          </p>
        </div>
        <span style={{
          backgroundColor: '#1e3a8a', color: '#ffffff',
          borderRadius: 20, padding: '6px 18px',
          fontSize: 13, fontWeight: 600, flexShrink: 0,
          alignSelf: 'flex-start',
        }}>
          DS N°44 · Ley 16.744
        </span>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setTabActivo(tab.id)}
            style={{
              padding: '10px 22px', borderRadius: 8, border: 'none',
              cursor: 'pointer', fontSize: 14, fontWeight: 600,
              backgroundColor: tabActivo === tab.id ? '#1e3a8a' : '#f1f5f9',
              color: tabActivo === tab.id ? '#ffffff' : '#64748b',
              transition: 'all 0.15s ease',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Contenido del tab */}
      {tabActivo === 1 && <ChecklistRIOHS />}
      {tabActivo === 2 && <SistemaDocumental />}
    </div>
  );
}
