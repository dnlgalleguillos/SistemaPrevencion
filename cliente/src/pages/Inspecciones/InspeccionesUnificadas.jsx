import { useState } from 'react';
import { useLocation } from 'react-router-dom';

import DashboardInspecciones from './DashboardInspecciones';
import NuevaInspeccion    from '../NuevaInspeccion';
import ListadoInspecciones from '../ListadoInspecciones';
import GestionHallazgos   from '../GestionHallazgos';
import Informes           from '../Informes';

const TABS = [
  { id: 0, label: '📊 Dashboard',          desc: 'Métricas y resumen' },
  { id: 1, label: '🔍 Nueva Inspección',   desc: 'Crear nueva inspección' },
  { id: 2, label: '📋 Listado e Historial', desc: 'Todas las inspecciones' },
  { id: 3, label: '💡 Hallazgos',          desc: 'Seguimiento y cierre' },
  { id: 4, label: '📄 Informes PDF',       desc: 'Generación de informes' },
];

export default function InspeccionesUnificadas({ inspector }) {
  const location = useLocation();
  const [tabActivo, setTabActivo] = useState(location.state?.tab ?? 0);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 16px 40px' }}>

      {/* Tabs */}
      <div style={{
        display: 'flex',
        gap: 2,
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
                flex: 1,
                minWidth: 120,
                padding: '10px 12px',
                borderRadius: 9,
                border: 'none',
                backgroundColor: activo ? '#1e3a8a' : 'transparent',
                color: activo ? '#fff' : '#64748b',
                fontWeight: activo ? 700 : 500,
                fontSize: 13,
                cursor: 'pointer',
                boxShadow: activo ? '0 1px 4px rgba(0,0,0,0.12)' : 'none',
                transition: 'all 0.15s ease',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 2,
                whiteSpace: 'nowrap',
              }}
            >
              <span>{tab.label}</span>
              <span style={{ fontSize: 10, fontWeight: 400, opacity: 0.75 }}>{tab.desc}</span>
            </button>
          );
        })}
      </div>

      {/* Contenido de cada tab */}
      {tabActivo === 0 && <DashboardInspecciones />}
      {tabActivo === 1 && <NuevaInspeccion inspector={inspector} />}
      {tabActivo === 2 && <ListadoInspecciones />}
      {tabActivo === 3 && <GestionHallazgos />}
      {tabActivo === 4 && <Informes />}
    </div>
  );
}
