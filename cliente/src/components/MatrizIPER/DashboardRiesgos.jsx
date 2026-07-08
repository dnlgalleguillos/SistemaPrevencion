import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import MapaCalorRiesgos from './MapaCalorRiesgos';

const COLORES = {
  Crítico: '#dc2626', Alto: '#ea580c', Medio: '#ca8a04', Bajo: '#16a34a',
};

export default function DashboardRiesgos() {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch('/api/matriz-iper/dashboard/resumen')
      .then((r) => r.json())
      .then((d) => { setDatos(d); setCargando(false); })
      .catch((e) => { setError(e.message); setCargando(false); });
  }, []);

  if (cargando) return <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>Cargando dashboard...</div>;
  if (error) return <div style={{ padding: 20, color: '#dc2626' }}>Error: {error}</div>;
  if (!datos) return null;

  const { totales, mapaCalor, porArea, topRiesgos, pendientesCriticos } = datos;

  return (
    <div>
      {/* Alertas críticas */}
      {totales.total_criticos > 0 && (
        <div style={{
          backgroundColor: '#fef2f2', border: '1.5px solid #fca5a5',
          borderRadius: 10, padding: '12px 16px', marginBottom: 18,
          display: 'flex', gap: 10, alignItems: 'center',
        }}>
          <span style={{ fontSize: 20 }}>🚨</span>
          <div style={{ fontSize: 13, color: '#dc2626' }}>
            <strong>{totales.total_criticos} riesgo{totales.total_criticos > 1 ? 's' : ''} CRÍTICO{totales.total_criticos > 1 ? 'S' : ''}</strong> sin control implementado.
            Requieren acción inmediata según DS N°44.
          </div>
        </div>
      )}

      {/* Tarjetas KPI */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Matrices IPER', valor: totales.total_matrices, sub: 'vigentes en sistema', color: '#1e3a8a', bg: '#eff6ff' },
          { label: 'Peligros totales', valor: totales.total_peligros, sub: 'identificados', color: '#7c3aed', bg: '#f5f3ff' },
          { label: 'Críticos + Altos', valor: (totales.total_criticos || 0) + (totales.total_altos || 0), sub: 'pendientes control', color: '#dc2626', bg: '#fef2f2' },
          { label: 'Trabajadores', valor: totales.total_trabajadores || 0, sub: 'expuestos totales', color: '#059669', bg: '#f0fdf4' },
        ].map(({ label, valor, sub, color, bg }) => (
          <div key={label} style={{
            backgroundColor: bg, borderRadius: 12, padding: '16px 18px',
            border: `1.5px solid ${color}22`,
          }}>
            <div style={{ fontSize: 28, fontWeight: 800, color }}>{valor ?? 0}</div>
            <div style={{ fontSize: 13, fontWeight: 700, color, marginTop: 2 }}>{label}</div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{sub}</div>
          </div>
        ))}
      </div>

      {/* Distribución por nivel */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Mapa de calor */}
        <div style={{
          backgroundColor: '#fff', borderRadius: 12, padding: 18,
          border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
        }}>
          <MapaCalorRiesgos datos={mapaCalor} />
        </div>

        {/* Por nivel de riesgo */}
        <div style={{
          backgroundColor: '#fff', borderRadius: 12, padding: 18,
          border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 16 }}>
            Distribución por nivel de riesgo
          </div>
          {[
            { nivel: 'Crítico', valor: totales.total_criticos || 0 },
            { nivel: 'Alto',    valor: totales.total_altos || 0 },
            { nivel: 'Medio',   valor: totales.total_medios || 0 },
            { nivel: 'Bajo',    valor: totales.total_bajos || 0 },
          ].map(({ nivel, valor }) => {
            const pct = totales.total_peligros > 0 ? Math.round((valor / totales.total_peligros) * 100) : 0;
            const color = COLORES[nivel];
            return (
              <div key={nivel} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color }}>{nivel}</span>
                  <span style={{ fontSize: 13, color: '#64748b' }}>{valor} ({pct}%)</span>
                </div>
                <div style={{ height: 8, backgroundColor: '#f1f5f9', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%', borderRadius: 99,
                    backgroundColor: color,
                    width: `${pct}%`,
                    transition: 'width 0.6s ease',
                  }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Por área */}
      {porArea.length > 0 && (
        <div style={{
          backgroundColor: '#fff', borderRadius: 12, padding: 18,
          border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
          marginBottom: 24,
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 16 }}>
            Peligros por área de trabajo
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={porArea} margin={{ top: 4, right: 16, bottom: 4, left: 0 }}>
              <XAxis dataKey="area" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip
                formatter={(value, name) => [value, name === 'criticos' ? 'Críticos' : name === 'altos' ? 'Altos' : 'Total']}
                contentStyle={{ fontSize: 12 }}
              />
              <Bar dataKey="total" fill="#c7d2fe" name="total" radius={[4, 4, 0, 0]} />
              <Bar dataKey="criticos" fill="#dc2626" name="criticos" radius={[4, 4, 0, 0]} />
              <Bar dataKey="altos" fill="#ea580c" name="altos" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Top 5 riesgos más frecuentes */}
      {topRiesgos.length > 0 && (
        <div style={{
          backgroundColor: '#fff', borderRadius: 12, padding: 18,
          border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
          marginBottom: 24,
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 14 }}>
            Top 5 riesgos más frecuentes
          </div>
          {topRiesgos.map((r, i) => {
            const color = COLORES[r.clasificacion_max] || '#64748b';
            return (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '8px 0', borderBottom: i < topRiesgos.length - 1 ? '1px solid #f1f5f9' : 'none',
              }}>
                <span style={{
                  width: 26, height: 26, borderRadius: '50%',
                  backgroundColor: '#f1f5f9', display: 'inline-flex',
                  alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 800, color: '#64748b', flexShrink: 0,
                }}>
                  {i + 1}
                </span>
                <div style={{ flex: 1, fontSize: 13, color: '#1e293b' }}>{r.riesgo_asociado}</div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                  <span style={{ fontSize: 12, color: '#94a3b8' }}>{r.frecuencia} veces</span>
                  <span style={{
                    padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 700,
                    backgroundColor: color + '18', color, border: `1px solid ${color}44`,
                  }}>
                    {r.clasificacion_max}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pendientes críticos */}
      {pendientesCriticos.length > 0 && (
        <div style={{
          backgroundColor: '#fff', borderRadius: 12, padding: 18,
          border: '1.5px solid #fca5a5', boxShadow: '0 1px 4px rgba(220,38,38,0.08)',
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#dc2626', marginBottom: 14 }}>
            🚨 Peligros Críticos/Altos sin control implementado
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
              <thead>
                <tr style={{ backgroundColor: '#f8fafc' }}>
                  {['Riesgo', 'Nivel', 'Área', 'Cargo', 'Plazo', 'Responsable'].map((h) => (
                    <th key={h} style={{ padding: '8px 10px', textAlign: 'left', color: '#64748b', fontWeight: 700, borderBottom: '2px solid #e2e8f0' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pendientesCriticos.map((p) => {
                  const color = COLORES[p.clasificacion] || '#64748b';
                  return (
                    <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '8px 10px', color: '#1e293b', fontWeight: 600 }}>{p.riesgo_asociado}</td>
                      <td style={{ padding: '8px 10px' }}>
                        <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 700, backgroundColor: color + '18', color, border: `1px solid ${color}44` }}>
                          {p.clasificacion}
                        </span>
                      </td>
                      <td style={{ padding: '8px 10px', color: '#64748b' }}>{p.area}</td>
                      <td style={{ padding: '8px 10px', color: '#64748b' }}>{p.cargo}</td>
                      <td style={{ padding: '8px 10px', color: '#7c3aed', fontWeight: 600 }}>{p.plazo_implementacion}</td>
                      <td style={{ padding: '8px 10px', color: '#64748b' }}>{p.responsable_sugerido}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
