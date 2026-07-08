import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const NIVEL_COLOR = { critico: '#dc2626', importante: '#f59e0b', menor: '#3b82f6' };

function FilaAlerta({ icono, texto, detalle, color, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '7px 10px', borderRadius: 6, cursor: onClick ? 'pointer' : 'default',
        borderLeft: `3px solid ${color}`, backgroundColor: `${color}10`,
        marginBottom: 4, transition: 'opacity 0.12s',
      }}
      onMouseEnter={(e) => onClick && (e.currentTarget.style.opacity = '0.8')}
      onMouseLeave={(e) => (e.currentTarget.style.opacity = '1')}
    >
      <span style={{ fontSize: 15 }}>{icono}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {texto}
        </p>
        {detalle && <p style={{ margin: '1px 0 0', fontSize: 11, color: '#64748b' }}>{detalle}</p>}
      </div>
    </div>
  );
}

export default function PanelAlertas() {
  const [data, setData]       = useState(null);
  const [cargando, setCargando] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/dashboard/alertas')
      .then((r) => r.json())
      .then((d) => { setData(d); setCargando(false); })
      .catch(() => setCargando(false));
  }, []);

  const total = data
    ? data.hallazgosVencidos.length + data.inspeccionesVencidas.length + data.capsSinAsistencia.length
    : 0;

  return (
    <div style={{
      backgroundColor: '#fff',
      borderRadius: 12,
      border: '1px solid #e2e8f0',
      padding: '16px 20px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <h3 style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#1e293b' }}>
          Panel de alertas
        </h3>
        {!cargando && (
          <span style={{
            padding: '2px 10px', borderRadius: 20, fontSize: 11, fontWeight: 700,
            backgroundColor: total > 0 ? '#fee2e2' : '#dcfce7',
            color: total > 0 ? '#dc2626' : '#15803d',
          }}>
            {total > 0 ? `${total} alerta${total !== 1 ? 's' : ''}` : '✓ Sin alertas'}
          </span>
        )}
      </div>

      {cargando && <p style={{ margin: 0, fontSize: 13, color: '#94a3b8' }}>Cargando...</p>}

      {!cargando && total === 0 && (
        <p style={{ margin: 0, fontSize: 13, color: '#15803d', fontWeight: 600, textAlign: 'center', padding: '8px 0' }}>
          ✓ Todo en orden — sin alertas pendientes
        </p>
      )}

      {!cargando && total > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>

          {/* Hallazgos vencidos */}
          {data.hallazgosVencidos.length > 0 && (
            <div>
              <p style={{ margin: '0 0 6px', fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Hallazgos vencidos ({data.hallazgosVencidos.length})
              </p>
              {data.hallazgosVencidos.map((h) => (
                <FilaAlerta
                  key={h.id}
                  icono="⚠"
                  texto={h.descripcion}
                  detalle={`${h.sector} · Vencido hace ${h.dias_vencido} día${h.dias_vencido !== 1 ? 's' : ''}`}
                  color={NIVEL_COLOR[h.nivel_riesgo] || '#64748b'}
                  onClick={() => navigate('/inspecciones', { state: { tab: 3 } })}
                />
              ))}
            </div>
          )}

          {/* Inspecciones programadas vencidas */}
          {data.inspeccionesVencidas.length > 0 && (
            <div>
              <p style={{ margin: '0 0 6px', fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Inspecciones sin ejecutar ({data.inspeccionesVencidas.length})
              </p>
              {data.inspeccionesVencidas.map((i) => (
                <FilaAlerta
                  key={i.id}
                  icono="🔍"
                  texto={i.sector}
                  detalle={`${i.inspector_nombre} · Programada ${i.fecha}`}
                  color="#f59e0b"
                  onClick={() => navigate('/inspecciones', { state: { tab: 2 } })}
                />
              ))}
            </div>
          )}

          {/* Capacitaciones sin asistencia */}
          {data.capsSinAsistencia.length > 0 && (
            <div>
              <p style={{ margin: '0 0 6px', fontSize: 11, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Capacitaciones sin asistencia ({data.capsSinAsistencia.length})
              </p>
              {data.capsSinAsistencia.map((c) => (
                <FilaAlerta
                  key={c.id}
                  icono="🎓"
                  texto={c.titulo}
                  detalle={c.fecha_programada || `Mes ${c.mes}`}
                  color="#6d28d9"
                  onClick={() => navigate('/capacitaciones')}
                />
              ))}
            </div>
          )}

        </div>
      )}
    </div>
  );
}
