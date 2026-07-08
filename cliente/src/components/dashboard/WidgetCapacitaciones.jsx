import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Tarjeta from '../comunes/Tarjeta';

function AnilloCumplimiento({ porcentaje }) {
  const r = 32;
  const circ = 2 * Math.PI * r;
  const offset = circ - (porcentaje / 100) * circ;
  const color = porcentaje >= 75 ? '#15803d' : porcentaje >= 40 ? '#f59e0b' : '#dc2626';

  return (
    <div style={{ position: 'relative', width: 80, height: 80, flexShrink: 0 }}>
      <svg width="80" height="80" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="40" cy="40" r={r} fill="none" stroke="#f1f5f9" strokeWidth="7" />
        <circle cx="40" cy="40" r={r} fill="none" stroke={color} strokeWidth="7"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.5s ease' }} />
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{ fontSize: 15, fontWeight: 800, color, lineHeight: 1 }}>{porcentaje}%</span>
        <span style={{ fontSize: 9, color: '#94a3b8', fontWeight: 600 }}>plan</span>
      </div>
    </div>
  );
}

export default function WidgetCapacitaciones() {
  const [data, setData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const año = new Date().getFullYear();
    fetch(`/api/capacitaciones/dashboard?año=${año}`)
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);

  if (!data) {
    return (
      <Tarjeta titulo="Capacitaciones">
        <p style={{ color: '#94a3b8', fontSize: 13 }}>Cargando...</p>
      </Tarjeta>
    );
  }

  const { cumplimiento, realizadas, total, programadas, horas, promedioAprobacion, proximas } = data;
  const proxima = proximas?.[0];

  return (
    <Tarjeta titulo="Plan Anual de Capacitaciones" className="flex-1 flex flex-col">
      {/* Anillo + stats */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 14 }}>
        <AnilloCumplimiento porcentaje={cumplimiento} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 12px' }}>
            {[
              { label: 'Realizadas', val: realizadas, color: '#15803d' },
              { label: 'Programadas', val: programadas, color: '#1e3a8a' },
              { label: 'Total plan', val: total, color: '#475569' },
              { label: 'Horas', val: horas ? `${horas}h` : '—', color: '#475569' },
            ].map(({ label, val, color }) => (
              <div key={label}>
                <span style={{ fontSize: 11, color: '#94a3b8' }}>{label}</span>
                <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color }}>{val}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tasa aprobación */}
      {promedioAprobacion !== null && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '7px 10px', borderRadius: 8, backgroundColor: '#f8fafc',
          marginBottom: 10,
        }}>
          <span style={{ fontSize: 12, color: '#64748b' }}>Tasa de aprobación</span>
          <span style={{
            fontSize: 13, fontWeight: 700,
            color: promedioAprobacion >= 80 ? '#15803d' : promedioAprobacion >= 60 ? '#f59e0b' : '#dc2626',
          }}>
            {promedioAprobacion}%
          </span>
        </div>
      )}

      {/* Próxima */}
      {proxima ? (
        <div style={{
          borderLeft: '3px solid #1e3a8a', paddingLeft: 10,
          marginBottom: 12,
        }}>
          <p style={{ margin: 0, fontSize: 11, color: '#94a3b8' }}>Próxima capacitación</p>
          <p style={{ margin: '2px 0 0', fontSize: 13, fontWeight: 700, color: '#1e293b' }}>
            {proxima.titulo}
          </p>
          <p style={{ margin: '1px 0 0', fontSize: 11, color: '#64748b' }}>
            {proxima.fecha_programada || `Mes ${proxima.mes}`}
          </p>
        </div>
      ) : (
        <p style={{ fontSize: 12, color: '#94a3b8', fontStyle: 'italic', marginBottom: 12 }}>
          Sin capacitaciones programadas
        </p>
      )}

      {/* Link al módulo — mt: auto lo empuja al fondo de la card */}
      <button
        onClick={() => navigate('/capacitaciones')}
        style={{
          marginTop: 'auto', width: '100%', padding: '7px 0', borderRadius: 8,
          border: '1.5px solid #1e3a8a', backgroundColor: 'transparent',
          color: '#1e3a8a', fontSize: 12, fontWeight: 600, cursor: 'pointer',
          transition: 'all 0.15s',
        }}
        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#1e3a8a'; e.currentTarget.style.color = '#fff'; }}
        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#1e3a8a'; }}
      >
        Ver módulo completo →
      </button>
    </Tarjeta>
  );
}
