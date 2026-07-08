import { useEffect, useState } from 'react';

const TIPO_CFG = {
  'Reclamo':      { bg: '#fee2e2', color: '#dc2626', border: '#fca5a5' },
  'Sugerencia':   { bg: '#eff6ff', color: '#1e3a8a', border: '#bfdbfe' },
  'Felicitación': { bg: '#dcfce7', color: '#16a34a', border: '#86efac' },
  'Consulta':     { bg: '#f8fafc', color: '#64748b', border: '#cbd5e1' },
};

const ESTADO_CFG = {
  'Abierto':     { bg: '#fee2e2', color: '#dc2626' },
  'En gestión':  { bg: '#fef9c3', color: '#ca8a04' },
  'Cerrado':     { bg: '#dcfce7', color: '#16a34a' },
};

const TIPOS    = ['Reclamo','Sugerencia','Felicitación','Consulta'];
const ORIGENES = ['Libro de reclamos','SERNAC','Presencial','Email','Redes sociales','Teléfono'];
const ESTADOS  = ['Abierto','En gestión','Cerrado'];

const VACIO = { fecha: '', tipo: 'Reclamo', origen: 'Presencial', area: '', descripcion: '', accion_tomada: '', estado: 'Abierto', fecha_respuesta: '', satisfecho: '' };

export default function SatisfaccionCliente() {
  const [lista, setLista] = useState([]);
  const [modal, setModal] = useState(false);
  const [detalle, setDetalle] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [editId, setEditId] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [filtroEstado, setFiltroEstado] = useState('todos');

  useEffect(() => { cargar(); }, []);
  function cargar() { fetch('/api/sgi/satisfaccion').then(r => r.json()).then(setLista); }

  function abrirNuevo() { setForm({ ...VACIO, fecha: new Date().toISOString().slice(0, 10) }); setEditId(null); setModal(true); }
  function abrirEditar(s) {
    setForm({
      fecha: s.fecha, tipo: s.tipo, origen: s.origen, area: s.area || '',
      descripcion: s.descripcion, accion_tomada: s.accion_tomada || '',
      estado: s.estado, fecha_respuesta: s.fecha_respuesta || '',
      satisfecho: s.satisfecho !== null ? String(s.satisfecho) : '',
    });
    setEditId(s.id); setDetalle(null); setModal(true);
  }
  async function guardar(e) {
    e.preventDefault(); setGuardando(true);
    const payload = { ...form, satisfecho: form.satisfecho !== '' ? parseInt(form.satisfecho) : null, fecha_respuesta: form.fecha_respuesta || null };
    await fetch(editId ? `/api/sgi/satisfaccion/${editId}` : '/api/sgi/satisfaccion', {
      method: editId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    });
    setGuardando(false); setModal(false); cargar();
  }
  async function eliminar(id) {
    if (!confirm('¿Eliminar este registro?')) return;
    await fetch(`/api/sgi/satisfaccion/${id}`, { method: 'DELETE' }); cargar();
  }

  const filtrada = lista.filter(s => {
    if (filtroTipo !== 'todos' && s.tipo !== filtroTipo) return false;
    if (filtroEstado !== 'todos' && s.estado !== filtroEstado) return false;
    return true;
  });

  const porTipo = (t) => lista.filter(s => s.tipo === t).length;
  const satisfechos = lista.filter(s => s.satisfecho === 1).length;
  const conSatisfaccion = lista.filter(s => s.satisfecho !== null).length;
  const pctSatisfaccion = conSatisfaccion > 0 ? Math.round((satisfechos / conSatisfaccion) * 100) : null;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>Satisfacción del Cliente — Cláusula 9.1.2</h3>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748b' }}>ISO 9001:2015 · {lista.length} registros · Mall Calama</p>
        </div>
        <button onClick={abrirNuevo} style={btnPrimario}>+ Nuevo registro</button>
      </div>

      {/* KPI satisfacción */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginBottom: 20 }}>
        {TIPOS.map(t => {
          const cfg = TIPO_CFG[t];
          return (
            <div key={t} style={{ backgroundColor: cfg.bg, border: `1.5px solid ${cfg.border}`, borderRadius: 10, padding: '12px 14px', cursor: 'pointer' }}
              onClick={() => setFiltroTipo(filtroTipo === t ? 'todos' : t)}>
              <p style={{ margin: 0, fontSize: 22, fontWeight: 900, color: cfg.color }}>{porTipo(t)}</p>
              <p style={{ margin: '3px 0 0', fontSize: 11, color: cfg.color, fontWeight: 600 }}>{t}s</p>
            </div>
          );
        })}
        <div style={{ backgroundColor: '#f0fdf4', border: '1.5px solid #86efac', borderRadius: 10, padding: '12px 14px' }}>
          <p style={{ margin: 0, fontSize: 22, fontWeight: 900, color: '#16a34a' }}>{pctSatisfaccion !== null ? `${pctSatisfaccion}%` : '—'}</p>
          <p style={{ margin: '3px 0 0', fontSize: 11, color: '#16a34a', fontWeight: 600 }}>Satisfacción</p>
        </div>
      </div>

      {/* Filtros estado */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Estado:</span>
        {[{ id: 'todos', label: 'Todos' }, ...ESTADOS.map(s => ({ id: s, label: s }))].map(f => (
          <button key={f.id} onClick={() => setFiltroEstado(f.id)}
            style={{ padding: '4px 12px', borderRadius: 99, fontSize: 11, fontWeight: 600, border: '1.5px solid',
              borderColor: filtroEstado === f.id ? '#1e3a8a' : '#e2e8f0',
              backgroundColor: filtroEstado === f.id ? '#1e3a8a' : '#fff',
              color: filtroEstado === f.id ? '#fff' : '#475569', cursor: 'pointer' }}>
            {f.label}
          </button>
        ))}
        {filtroTipo !== 'todos' && (
          <button onClick={() => setFiltroTipo('todos')} style={{ padding: '4px 12px', borderRadius: 99, fontSize: 11, fontWeight: 600, border: '1.5px solid #e2e8f0', backgroundColor: '#fff', color: '#dc2626', cursor: 'pointer' }}>
            ✕ Tipo: {filtroTipo}
          </button>
        )}
      </div>

      {/* Tabla */}
      <div style={{ overflowX: 'auto', borderRadius: 12, border: '1.5px solid #e2e8f0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc' }}>
              {['Fecha','Tipo','Origen','Área','Descripción','Acción tomada','Estado','Satisfecho','Acciones'].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: '#64748b', whiteSpace: 'nowrap', borderBottom: '1.5px solid #e2e8f0' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtrada.map((s, i) => {
              const tcfg = TIPO_CFG[s.tipo] || TIPO_CFG['Consulta'];
              const ecfg = ESTADO_CFG[s.estado] || ESTADO_CFG['Abierto'];
              return (
                <tr key={s.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                  <td style={tdStyle}>{s.fecha}</td>
                  <td style={tdStyle}>
                    <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: 10, fontWeight: 700, backgroundColor: tcfg.bg, color: tcfg.color }}>{s.tipo}</span>
                  </td>
                  <td style={tdStyle}>{s.origen}</td>
                  <td style={tdStyle}>{s.area || '—'}</td>
                  <td style={{ ...tdStyle, maxWidth: 200 }}>
                    <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={s.descripcion}>{s.descripcion}</span>
                  </td>
                  <td style={{ ...tdStyle, maxWidth: 160 }}>
                    <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={s.accion_tomada}>{s.accion_tomada || '—'}</span>
                  </td>
                  <td style={tdStyle}>
                    <span style={{ padding: '2px 7px', borderRadius: 99, fontSize: 10, fontWeight: 700, backgroundColor: ecfg.bg, color: ecfg.color }}>{s.estado}</span>
                  </td>
                  <td style={tdStyle}>
                    {s.satisfecho === 1 ? '😊 Sí' : s.satisfecho === 0 ? '😞 No' : '—'}
                  </td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', gap: 3 }}>
                      <button onClick={() => setDetalle(s)} style={btnIcono} title="Ver">👁</button>
                      <button onClick={() => abrirEditar(s)} style={btnIcono} title="Editar">✏️</button>
                      <button onClick={() => eliminar(s.id)} style={btnIcono} title="Eliminar">🗑️</button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtrada.length === 0 && (
              <tr><td colSpan={9} style={{ padding: 24, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>Sin registros con los filtros seleccionados</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal detalle */}
      {detalle && (
        <div style={overlay}>
          <div style={{ ...modalBox, maxWidth: 560 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                  <span style={{ padding: '3px 9px', borderRadius: 99, fontSize: 10, fontWeight: 700, backgroundColor: TIPO_CFG[detalle.tipo]?.bg, color: TIPO_CFG[detalle.tipo]?.color }}>{detalle.tipo}</span>
                  <span style={{ padding: '3px 9px', borderRadius: 99, fontSize: 10, fontWeight: 700, backgroundColor: ESTADO_CFG[detalle.estado]?.bg, color: ESTADO_CFG[detalle.estado]?.color }}>{detalle.estado}</span>
                </div>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: '#64748b' }}>{detalle.fecha} · {detalle.origen} {detalle.area ? `· ${detalle.area}` : ''}</p>
              </div>
              <button onClick={() => setDetalle(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8' }}>✕</button>
            </div>
            {[
              { label: 'Descripción', val: detalle.descripcion },
              { label: 'Acción tomada', val: detalle.accion_tomada },
              { label: 'Fecha de respuesta', val: detalle.fecha_respuesta },
              { label: 'Cliente satisfecho', val: detalle.satisfecho === 1 ? '😊 Sí' : detalle.satisfecho === 0 ? '😞 No' : null },
            ].filter(f => f.val).map(({ label, val }) => (
              <div key={label} style={{ marginBottom: 12 }}>
                <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.4 }}>{label}</p>
                <p style={{ margin: '3px 0 0', fontSize: 13, color: '#1e293b', lineHeight: 1.5 }}>{val}</p>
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
          <div style={{ ...modalBox, maxWidth: 620 }}>
            <h3 style={{ margin: '0 0 18px', fontSize: 16, fontWeight: 800, color: '#1e293b' }}>{editId ? 'Editar registro' : 'Nuevo registro'}</h3>
            <form onSubmit={guardar}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 13 }}>
                <div>
                  <label style={estiloLabel}>Fecha *</label>
                  <input required type="date" value={form.fecha} onChange={e => setForm(p => ({ ...p, fecha: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Tipo *</label>
                  <select value={form.tipo} onChange={e => setForm(p => ({ ...p, tipo: e.target.value }))} style={estiloInput}>
                    {TIPOS.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label style={estiloLabel}>Origen *</label>
                  <select value={form.origen} onChange={e => setForm(p => ({ ...p, origen: e.target.value }))} style={estiloInput}>
                    {ORIGENES.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Área involucrada</label>
                  <input value={form.area} onChange={e => setForm(p => ({ ...p, area: e.target.value }))} style={estiloInput} placeholder="Ej: Estacionamiento, Food Court..." />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Descripción *</label>
                  <textarea required rows={3} value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))} style={{ ...estiloInput, resize: 'vertical' }} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Acción tomada</label>
                  <textarea rows={2} value={form.accion_tomada} onChange={e => setForm(p => ({ ...p, accion_tomada: e.target.value }))} style={{ ...estiloInput, resize: 'vertical' }} />
                </div>
                <div>
                  <label style={estiloLabel}>Estado *</label>
                  <select value={form.estado} onChange={e => setForm(p => ({ ...p, estado: e.target.value }))} style={estiloInput}>
                    {ESTADOS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label style={estiloLabel}>Fecha de respuesta</label>
                  <input type="date" value={form.fecha_respuesta} onChange={e => setForm(p => ({ ...p, fecha_respuesta: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>¿Cliente satisfecho?</label>
                  <select value={form.satisfecho} onChange={e => setForm(p => ({ ...p, satisfecho: e.target.value }))} style={estiloInput}>
                    <option value="">— Sin registrar —</option>
                    <option value="1">😊 Sí</option>
                    <option value="0">😞 No</option>
                  </select>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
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

const tdStyle = { padding: '10px 12px', borderBottom: '1px solid #f1f5f9', verticalAlign: 'middle', fontSize: 12, color: '#1e293b' };
const overlay = { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 };
const modalBox = { backgroundColor: '#fff', borderRadius: 14, padding: 28, width: '100%', maxHeight: '92vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' };
const btnPrimario = { padding: '9px 20px', borderRadius: 9, border: 'none', backgroundColor: '#1e3a8a', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' };
const btnSecundario = { padding: '9px 20px', borderRadius: 9, border: '1.5px solid #e2e8f0', backgroundColor: '#fff', color: '#475569', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
const btnIcono = { background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, padding: '0 2px' };
const estiloLabel = { display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 5 };
const estiloInput = { width: '100%', borderRadius: 8, border: '1.5px solid #e2e8f0', padding: '8px 12px', fontSize: 13, outline: 'none', fontFamily: 'inherit', color: '#1e293b', boxSizing: 'border-box' };
