import { useEffect, useState } from 'react';

const FACTOR_CONFIG = {
  'Agua':         { color: '#0ea5e9', bg: '#e0f2fe', icono: '💧' },
  'Aire':         { color: '#6366f1', bg: '#e0e7ff', icono: '💨' },
  'Suelo':        { color: '#a16207', bg: '#fef9c3', icono: '🌍' },
  'Energía':      { color: '#f59e0b', bg: '#fffbeb', icono: '⚡' },
  'Residuos':     { color: '#64748b', bg: '#f1f5f9', icono: '🗑' },
  'Biodiversidad':{ color: '#22c55e', bg: '#f0fdf4', icono: '🌿' },
  'Comunidad':    { color: '#ec4899', bg: '#fdf2f8', icono: '🏘' },
};

const MAGNITUD_LABEL = ['', 'Insignificante', 'Menor', 'Moderada', 'Alta', 'Muy alta'];
const FRECUENCIA_LABEL = ['', 'Esporádica', 'Anual', 'Mensual', 'Semanal', 'Continua'];

const VACIO = {
  proceso: '', aspecto: '', impacto: '', tipo_aspecto: 'Directo',
  condicion: 'Normal', factor_ambiental: 'Agua', magnitud: 3, frecuencia: 3,
  control_operacional: '', objetivo_asociado: '', responsable: '',
};

function colorSignificancia(sig) {
  if (sig >= 15) return { bg: '#fee2e2', color: '#991b1b', label: 'Muy alto' };
  if (sig >= 9)  return { bg: '#fef9c3', color: '#854d0e', label: 'Significativo' };
  return { bg: '#dcfce7', color: '#166534', label: 'No significativo' };
}

export default function AspectosImpactos() {
  const [lista, setLista] = useState([]);
  const [modal, setModal] = useState(false);
  const [detalle, setDetalle] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [editId, setEditId] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [filtroProceso, setFiltroProceso] = useState('Todos');
  const [filtroSig, setFiltroSig] = useState('Todos');

  useEffect(() => { cargar(); }, []);

  function cargar() {
    fetch('/api/sgi/aspectos-impactos').then(r => r.json()).then(setLista);
  }

  const procesos = ['Todos', ...new Set(lista.map(a => a.proceso))];
  const filtrados = lista.filter(a => {
    const okP = filtroProceso === 'Todos' || a.proceso === filtroProceso;
    const okS = filtroSig === 'Todos'
      || (filtroSig === 'Significativo' && a.significativo === 1)
      || (filtroSig === 'No significativo' && a.significativo === 0);
    return okP && okS;
  });

  const significativos = lista.filter(a => a.significativo === 1).length;

  function abrirNuevo() { setForm(VACIO); setEditId(null); setDetalle(null); setModal(true); }
  function abrirEditar(a) {
    setForm({ proceso: a.proceso, aspecto: a.aspecto, impacto: a.impacto, tipo_aspecto: a.tipo_aspecto,
      condicion: a.condicion, factor_ambiental: a.factor_ambiental, magnitud: a.magnitud, frecuencia: a.frecuencia,
      control_operacional: a.control_operacional || '', objetivo_asociado: a.objetivo_asociado || '', responsable: a.responsable || '' });
    setEditId(a.id); setDetalle(null); setModal(true);
  }

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    await fetch(editId ? `/api/sgi/aspectos-impactos/${editId}` : '/api/sgi/aspectos-impactos', {
      method: editId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setGuardando(false); setModal(false); cargar();
  }

  async function eliminar(id) {
    if (!confirm('¿Eliminar este aspecto ambiental?')) return;
    await fetch(`/api/sgi/aspectos-impactos/${id}`, { method: 'DELETE' });
    cargar();
  }

  const sig = form.magnitud * form.frecuencia;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>Aspectos e Impactos Ambientales — Cláusula 6.1.2</h3>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748b' }}>ISO 14001:2015 · Mall Calama · {significativos} de {lista.length} aspectos significativos</p>
        </div>
        <button onClick={abrirNuevo} style={btnPrimario}>+ Nuevo aspecto</button>
      </div>

      {/* Resumen por factor ambiental */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {Object.entries(FACTOR_CONFIG).map(([factor, cfg]) => {
          const n = lista.filter(a => a.factor_ambiental === factor).length;
          if (!n) return null;
          return (
            <span key={factor} style={{ padding: '5px 12px', borderRadius: 99, fontSize: 11, fontWeight: 700, backgroundColor: cfg.bg, color: cfg.color }}>
              {cfg.icono} {factor}: {n}
            </span>
          );
        })}
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
        <select value={filtroProceso} onChange={e => setFiltroProceso(e.target.value)} style={estiloSelect}>
          {procesos.map(p => <option key={p}>{p === 'Todos' ? 'Todos los procesos' : p}</option>)}
        </select>
        <select value={filtroSig} onChange={e => setFiltroSig(e.target.value)} style={estiloSelect}>
          <option value="Todos">Todos</option>
          <option value="Significativo">Solo significativos</option>
          <option value="No significativo">No significativos</option>
        </select>
      </div>

      {/* Tabla */}
      <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid #e2e8f0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc' }}>
              {['Proceso', 'Aspecto / Impacto', 'Factor', 'Cond.', 'M', 'F', 'Sig.', 'Nivel', ''].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: '#475569', borderBottom: '1px solid #e2e8f0', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtrados.map((a, i) => {
              const fc = FACTOR_CONFIG[a.factor_ambiental] || FACTOR_CONFIG['Agua'];
              const sc = colorSignificancia(a.significancia);
              return (
                <tr key={a.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                  <td style={{ padding: '10px 12px', maxWidth: 160, fontWeight: 600, color: '#334155' }}>{a.proceso}</td>
                  <td style={{ padding: '10px 12px', maxWidth: 240 }}>
                    <p style={{ margin: 0, color: '#1e293b', fontWeight: 600 }}>{a.aspecto}</p>
                    <p style={{ margin: '2px 0 0', color: '#64748b', fontSize: 11, fontStyle: 'italic' }}>{a.impacto}</p>
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ padding: '3px 8px', borderRadius: 99, fontSize: 11, fontWeight: 700, backgroundColor: fc.bg, color: fc.color }}>
                      {fc.icono} {a.factor_ambiental}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', color: '#475569', whiteSpace: 'nowrap' }}>
                    <span style={{
                      padding: '2px 7px', borderRadius: 99, fontSize: 10, fontWeight: 700,
                      backgroundColor: a.condicion === 'Normal' ? '#f1f5f9' : a.condicion === 'Anormal' ? '#fef9c3' : '#fee2e2',
                      color: a.condicion === 'Normal' ? '#475569' : a.condicion === 'Anormal' ? '#854d0e' : '#991b1b',
                    }}>
                      {a.condicion}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#1e293b' }}>{a.magnitud}</td>
                  <td style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 700, color: '#1e293b' }}>{a.frecuencia}</td>
                  <td style={{ padding: '10px 12px', textAlign: 'center', fontWeight: 800, color: sc.color }}>{a.significancia}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ padding: '3px 9px', borderRadius: 99, fontSize: 10, fontWeight: 700, backgroundColor: sc.bg, color: sc.color }}>
                      {sc.label}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                    <button onClick={() => setDetalle(a)} style={btnIcono} title="Ver">👁</button>
                    <button onClick={() => abrirEditar(a)} style={btnIcono} title="Editar">✏️</button>
                    <button onClick={() => eliminar(a.id)} style={btnIcono} title="Eliminar">🗑️</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal detalle */}
      {detalle && (
        <div style={overlay}>
          <div style={{ ...modalBox, maxWidth: 600 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <p style={{ margin: 0, fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>{detalle.proceso}</p>
                <h3 style={{ margin: '4px 0 0', fontSize: 15, fontWeight: 800, color: '#1e293b' }}>{detalle.aspecto}</h3>
              </div>
              <button onClick={() => setDetalle(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8' }}>✕</button>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14, flexWrap: 'wrap' }}>
              {(() => { const sc = colorSignificancia(detalle.significancia); return (
                <span style={{ padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, backgroundColor: sc.bg, color: sc.color }}>
                  Significancia: {detalle.significancia} — {sc.label}
                </span>
              ); })()}
              <span style={{ padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, backgroundColor: FACTOR_CONFIG[detalle.factor_ambiental]?.bg, color: FACTOR_CONFIG[detalle.factor_ambiental]?.color }}>
                {FACTOR_CONFIG[detalle.factor_ambiental]?.icono} {detalle.factor_ambiental}
              </span>
            </div>
            {[
              { label: 'Impacto ambiental', val: detalle.impacto },
              { label: `Magnitud (${detalle.magnitud}/5)`, val: MAGNITUD_LABEL[detalle.magnitud] },
              { label: `Frecuencia (${detalle.frecuencia}/5)`, val: FRECUENCIA_LABEL[detalle.frecuencia] },
              { label: 'Tipo de aspecto', val: detalle.tipo_aspecto },
              { label: 'Condición', val: detalle.condicion },
              { label: 'Control operacional', val: detalle.control_operacional },
              { label: 'Objetivo asociado', val: detalle.objetivo_asociado },
              { label: 'Responsable', val: detalle.responsable },
            ].filter(f => f.val).map(({ label, val }) => (
              <div key={label} style={{ marginBottom: 10 }}>
                <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.4 }}>{label}</p>
                <p style={{ margin: '2px 0 0', fontSize: 13, color: '#1e293b', lineHeight: 1.5 }}>{val}</p>
              </div>
            ))}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 16 }}>
              <button onClick={() => { abrirEditar(detalle); setDetalle(null); }} style={btnPrimario}>Editar</button>
              <button onClick={() => setDetalle(null)} style={btnSecundario}>Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal formulario */}
      {modal && (
        <div style={overlay}>
          <div style={{ ...modalBox, maxWidth: 680 }}>
            <h3 style={{ margin: '0 0 18px', fontSize: 16, fontWeight: 800, color: '#1e293b' }}>
              {editId ? 'Editar aspecto ambiental' : 'Nuevo aspecto ambiental'}
            </h3>
            <form onSubmit={guardar}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Proceso / Actividad *</label>
                  <input required value={form.proceso} onChange={e => setForm(p => ({ ...p, proceso: e.target.value }))}
                    style={estiloInput} placeholder="Ej: Climatización y HVAC, Limpieza de instalaciones..." />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Aspecto ambiental *</label>
                  <input required value={form.aspecto} onChange={e => setForm(p => ({ ...p, aspecto: e.target.value }))}
                    style={estiloInput} placeholder="¿Qué hace la actividad al medio ambiente?" />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Impacto ambiental *</label>
                  <textarea required rows={2} value={form.impacto} onChange={e => setForm(p => ({ ...p, impacto: e.target.value }))}
                    style={{ ...estiloInput, resize: 'vertical' }} placeholder="¿Cuál es la consecuencia ambiental?" />
                </div>
                <div>
                  <label style={estiloLabel}>Factor ambiental</label>
                  <select value={form.factor_ambiental} onChange={e => setForm(p => ({ ...p, factor_ambiental: e.target.value }))} style={estiloInput}>
                    {Object.keys(FACTOR_CONFIG).map(f => <option key={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label style={estiloLabel}>Condición</label>
                  <select value={form.condicion} onChange={e => setForm(p => ({ ...p, condicion: e.target.value }))} style={estiloInput}>
                    <option>Normal</option><option>Anormal</option><option>Emergencia</option>
                  </select>
                </div>
                <div>
                  <label style={estiloLabel}>Tipo de aspecto</label>
                  <select value={form.tipo_aspecto} onChange={e => setForm(p => ({ ...p, tipo_aspecto: e.target.value }))} style={estiloInput}>
                    <option>Directo</option><option>Indirecto</option>
                  </select>
                </div>

                {/* Sliders de magnitud y frecuencia */}
                <div>
                  <label style={estiloLabel}>Magnitud: {form.magnitud}/5 — {MAGNITUD_LABEL[form.magnitud]}</label>
                  <input type="range" min={1} max={5} value={form.magnitud}
                    onChange={e => setForm(p => ({ ...p, magnitud: +e.target.value }))}
                    style={{ width: '100%', accentColor: '#1e3a8a' }} />
                </div>
                <div>
                  <label style={estiloLabel}>Frecuencia: {form.frecuencia}/5 — {FRECUENCIA_LABEL[form.frecuencia]}</label>
                  <input type="range" min={1} max={5} value={form.frecuencia}
                    onChange={e => setForm(p => ({ ...p, frecuencia: +e.target.value }))}
                    style={{ width: '100%', accentColor: '#1e3a8a' }} />
                </div>

                {/* Resultado en tiempo real */}
                <div style={{ gridColumn: '1 / -1' }}>
                  {(() => { const sc = colorSignificancia(sig); return (
                    <div style={{ padding: '10px 14px', borderRadius: 10, backgroundColor: sc.bg, border: `1px solid ${sc.color}30` }}>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: sc.color }}>
                        Significancia: {sig} / 25 — {sc.label}
                        {sig >= 9 ? ' ⚠ Requiere control operacional' : ' ✓ Monitoreo estándar'}
                      </p>
                    </div>
                  ); })()}
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Control operacional</label>
                  <textarea rows={2} value={form.control_operacional} onChange={e => setForm(p => ({ ...p, control_operacional: e.target.value }))}
                    style={{ ...estiloInput, resize: 'vertical' }} placeholder="Medidas de control existentes o planificadas..." />
                </div>
                <div>
                  <label style={estiloLabel}>Objetivo asociado</label>
                  <input value={form.objetivo_asociado} onChange={e => setForm(p => ({ ...p, objetivo_asociado: e.target.value }))}
                    style={estiloInput} placeholder="Meta ambiental vinculada" />
                </div>
                <div>
                  <label style={estiloLabel}>Responsable</label>
                  <input value={form.responsable} onChange={e => setForm(p => ({ ...p, responsable: e.target.value }))}
                    style={estiloInput} placeholder="Nombre del responsable" />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
                <button type="button" onClick={() => setModal(false)} style={btnSecundario}>Cancelar</button>
                <button type="submit" disabled={guardando} style={btnPrimario}>{guardando ? 'Guardando...' : editId ? 'Actualizar' : 'Registrar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const overlay = { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 };
const modalBox = { backgroundColor: '#fff', borderRadius: 14, padding: 28, width: '100%', maxHeight: '92vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' };
const btnPrimario = { padding: '9px 20px', borderRadius: 9, border: 'none', backgroundColor: '#1e3a8a', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' };
const btnSecundario = { padding: '9px 20px', borderRadius: 9, border: '1.5px solid #e2e8f0', backgroundColor: '#fff', color: '#475569', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
const btnIcono = { background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, padding: '0 2px' };
const estiloLabel = { display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 5 };
const estiloInput = { width: '100%', borderRadius: 8, border: '1.5px solid #e2e8f0', padding: '8px 12px', fontSize: 13, outline: 'none', fontFamily: 'inherit', color: '#1e293b', boxSizing: 'border-box' };
const estiloSelect = { padding: '8px 12px', borderRadius: 8, border: '1.5px solid #e2e8f0', fontSize: 12, outline: 'none', color: '#475569', backgroundColor: '#fff', cursor: 'pointer' };
