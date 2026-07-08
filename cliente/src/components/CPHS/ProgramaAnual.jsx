import { useEffect, useState } from 'react';

const MESES_NOMBRES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

const TIPO_ICONO = {
  'Reunión ordinaria': '📋',
  'Actividad especial': '⭐',
  'Capacitación': '📚',
  'Inspección': '🔍',
  'Simulacro': '🚨',
  'Otro': '📌',
};

export default function ProgramaAnual() {
  const [programa, setPrograma] = useState([]);
  const [año, setAño] = useState(2026);
  const [cargando, setCargando] = useState(true);
  const [modalAgregar, setModalAgregar] = useState(null); // mes número o null
  const [form, setForm] = useState({ tipo_actividad: 'Reunión ordinaria', descripcion: '', responsable: 'CPHS' });

  const cargar = () => fetch(`/api/cphs/programa/${año}`).then((r) => r.json())
    .then((d) => { setPrograma(d); setCargando(false); });

  useEffect(() => { setCargando(true); cargar(); }, [año]);

  const toggleRealizado = async (actividad) => {
    await fetch(`/api/cphs/programa/${actividad.id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...actividad, realizado: !actividad.realizado }),
    });
    cargar();
  };

  const agregarActividad = async (e) => {
    e.preventDefault();
    await fetch('/api/cphs/programa', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, mes: modalAgregar, año }),
    });
    setModalAgregar(null);
    setForm({ tipo_actividad: 'Reunión ordinaria', descripcion: '', responsable: 'CPHS' });
    cargar();
  };

  const actividadesPorMes = (mes) => programa.filter((a) => a.mes === mes);
  const totalRealizadas = programa.filter((a) => a.realizado).length;
  const pct = programa.length > 0 ? Math.round((totalRealizadas / programa.length) * 100) : 0;
  const color = pct >= 80 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444';

  if (cargando) return <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>Cargando programa...</div>;

  return (
    <div>
      {/* Encabezado con selector de año y progreso */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20, flexWrap: 'wrap' }}>
        <div>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#374151', marginRight: 8 }}>Año:</label>
          <select value={año} onChange={(e) => setAño(parseInt(e.target.value))}
            style={{ padding: '7px 12px', borderRadius: 8, border: '1.5px solid #e2e8f0', fontSize: 14, fontWeight: 700 }}>
            {[2025, 2026, 2027].map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontSize: 12, color: '#64748b', marginBottom: 4 }}>
            Cumplimiento: <strong style={{ color }}>{totalRealizadas}/{programa.length}</strong> actividades realizadas
          </div>
          <div style={{ height: 8, backgroundColor: '#e2e8f0', borderRadius: 99, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${pct}%`, backgroundColor: color, borderRadius: 99, transition: 'width 0.5s ease' }} />
          </div>
        </div>
        <div style={{ fontSize: 22, fontWeight: 800, color }}>{pct}%</div>
      </div>

      {/* Grid de 12 meses */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {MESES_NOMBRES.map((nombreMes, i) => {
          const mes = i + 1;
          const actividades = actividadesPorMes(mes);
          const realizadas = actividades.filter((a) => a.realizado).length;
          const mesActual = new Date().getMonth() + 1;
          const esMesActual = mes === mesActual && año === new Date().getFullYear();

          return (
            <div key={mes} style={{
              backgroundColor: '#fff', borderRadius: 12, padding: 14,
              border: esMesActual ? '2px solid #3b82f6' : '1px solid #e2e8f0',
              boxShadow: esMesActual ? '0 0 0 3px #bfdbfe' : '0 1px 3px rgba(0,0,0,0.04)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: esMesActual ? '#1e3a8a' : '#1e293b' }}>
                  {esMesActual && <span style={{ fontSize: 10, backgroundColor: '#1e3a8a', color: '#fff', padding: '1px 6px', borderRadius: 99, marginRight: 5 }}>HOY</span>}
                  {nombreMes}
                </div>
                {actividades.length > 0 && (
                  <span style={{ fontSize: 11, fontWeight: 600, color: realizadas === actividades.length ? '#16a34a' : '#94a3b8' }}>
                    {realizadas}/{actividades.length} ✓
                  </span>
                )}
              </div>

              {actividades.length === 0 ? (
                <div style={{ fontSize: 12, color: '#cbd5e1', textAlign: 'center', padding: '8px 0' }}>Sin actividades</div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {actividades.map((act) => (
                    <div key={act.id} style={{
                      display: 'flex', gap: 7, alignItems: 'flex-start',
                      padding: '6px 8px', borderRadius: 7,
                      backgroundColor: act.realizado ? '#f0fdf4' : '#f8fafc',
                      border: `1px solid ${act.realizado ? '#86efac' : '#e2e8f0'}`,
                    }}>
                      <span style={{ fontSize: 13, flexShrink: 0 }}>{TIPO_ICONO[act.tipo_actividad] || '📌'}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 12, color: act.realizado ? '#15803d' : '#1e293b', fontWeight: act.realizado ? 600 : 400, lineHeight: 1.3 }}>
                          {act.descripcion}
                        </div>
                        <div style={{ fontSize: 10, color: '#94a3b8', marginTop: 2 }}>{act.responsable}</div>
                      </div>
                      <button
                        onClick={() => toggleRealizado(act)}
                        title={act.realizado ? 'Marcar como pendiente' : 'Marcar como realizado'}
                        style={{
                          width: 20, height: 20, borderRadius: 4, border: `1.5px solid ${act.realizado ? '#22c55e' : '#cbd5e1'}`,
                          backgroundColor: act.realizado ? '#22c55e' : '#fff', color: '#fff',
                          cursor: 'pointer', fontSize: 10, fontWeight: 700,
                          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                        }}
                      >
                        {act.realizado ? '✓' : ''}
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={() => setModalAgregar(mes)}
                style={{
                  marginTop: 8, width: '100%', padding: '5px 0',
                  borderRadius: 7, border: '1.5px dashed #cbd5e1',
                  backgroundColor: 'transparent', color: '#94a3b8', fontSize: 11,
                  cursor: 'pointer', transition: 'all 0.12s ease',
                }}
                onMouseEnter={(e) => { e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.color = '#3b82f6'; }}
                onMouseLeave={(e) => { e.currentTarget.style.borderColor = '#cbd5e1'; e.currentTarget.style.color = '#94a3b8'; }}
              >
                + Agregar actividad
              </button>
            </div>
          );
        })}
      </div>

      {/* Leyenda */}
      <div style={{ display: 'flex', gap: 14, marginTop: 16, flexWrap: 'wrap', fontSize: 12, color: '#64748b' }}>
        {Object.entries(TIPO_ICONO).map(([tipo, ico]) => (
          <span key={tipo} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>{ico} {tipo}</span>
        ))}
      </div>

      {/* Modal agregar actividad */}
      {modalAgregar && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 1000, backgroundColor: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div style={{ backgroundColor: '#fff', borderRadius: 14, padding: 24, width: '100%', maxWidth: 440, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: '#1e293b', margin: 0 }}>
                Agregar actividad — {MESES_NOMBRES[modalAgregar - 1]} {año}
              </h3>
              <button onClick={() => setModalAgregar(null)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: '#94a3b8' }}>✕</button>
            </div>
            <form onSubmit={agregarActividad}>
              {[
                { label: 'Tipo de actividad', field: 'tipo_actividad', tag: 'select', options: Object.keys(TIPO_ICONO) },
                { label: 'Descripción', field: 'descripcion', tag: 'textarea' },
                { label: 'Responsable', field: 'responsable', tag: 'input' },
              ].map(({ label, field, tag, options }) => (
                <div key={field} style={{ marginBottom: 12 }}>
                  <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 4 }}>{label} *</label>
                  {tag === 'select' ? (
                    <select style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1.5px solid #e2e8f0', fontSize: 13 }}
                      value={form[field]} onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))}>
                      {options.map((o) => <option key={o} value={o}>{TIPO_ICONO[o]} {o}</option>)}
                    </select>
                  ) : tag === 'textarea' ? (
                    <textarea style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1.5px solid #e2e8f0', fontSize: 13, height: 70, resize: 'vertical', boxSizing: 'border-box' }}
                      value={form[field]} onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))} required />
                  ) : (
                    <input style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1.5px solid #e2e8f0', fontSize: 13, boxSizing: 'border-box' }}
                      value={form[field]} onChange={(e) => setForm((f) => ({ ...f, [field]: e.target.value }))} required />
                  )}
                </div>
              ))}
              <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 6 }}>
                <button type="button" onClick={() => setModalAgregar(null)} style={{ padding: '9px 18px', borderRadius: 8, border: '1px solid #e2e8f0', background: '#fff', color: '#64748b', fontSize: 13, cursor: 'pointer' }}>Cancelar</button>
                <button type="submit" style={{ padding: '9px 18px', borderRadius: 8, border: 'none', background: '#1e3a8a', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>Agregar</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
