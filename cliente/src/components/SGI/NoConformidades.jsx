import { useEffect, useState } from 'react';

const ESTADO_CFG = {
  'Abierta':    { bg: '#fee2e2', color: '#dc2626', border: '#fca5a5' },
  'En proceso': { bg: '#fef9c3', color: '#ca8a04', border: '#fde68a' },
  'Cerrada':    { bg: '#dcfce7', color: '#16a34a', border: '#86efac' },
  'Vencida':    { bg: '#f1f5f9', color: '#64748b', border: '#cbd5e1' },
};

const NORMA_CFG = {
  '9001':  { label: 'ISO 9001',  color: '#1e3a8a', bg: '#eff6ff' },
  '14001': { label: 'ISO 14001', color: '#166534', bg: '#f0fdf4' },
  '45001': { label: 'ISO 45001', color: '#7c2d12', bg: '#fff7ed' },
};

const ORIGENES = ['Auditoría interna','Reclamo cliente','Inspección SST','Fiscalización','Auto-detección','Accidente/Incidente','CPHS'];
const ESTADOS  = ['Abierta','En proceso','Cerrada','Vencida'];
const EFICACIAS = ['Eficaz','No eficaz'];

const VACIO = {
  codigo: '', fecha_deteccion: '', origen: 'Auditoría interna', norma_sgi: '9001',
  descripcion: '', accion_inmediata: '', causa_raiz: '', accion_correctiva: '',
  responsable: '', fecha_compromiso: '', fecha_cierre: '', estado: 'Abierta',
  eficacia: '', observaciones: '',
};

function generarCodigo() {
  const y = new Date().getFullYear();
  const n = String(Math.floor(Math.random() * 900) + 100).padStart(3, '0');
  return `NC-${y}-${n}`;
}

export default function NoConformidades() {
  const [lista, setLista] = useState([]);
  const [modal, setModal] = useState(false);
  const [detalle, setDetalle] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [editId, setEditId] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [filtroNorma, setFiltroNorma] = useState('todos');

  useEffect(() => { cargar(); }, []);
  function cargar() { fetch('/api/sgi/no-conformidades').then(r => r.json()).then(setLista); }

  function abrirNueva() { setForm({ ...VACIO, codigo: generarCodigo(), fecha_deteccion: new Date().toISOString().slice(0, 10) }); setEditId(null); setModal(true); }
  function abrirEditar(nc) {
    setForm({
      codigo: nc.codigo, fecha_deteccion: nc.fecha_deteccion || '', origen: nc.origen, norma_sgi: nc.norma_sgi,
      descripcion: nc.descripcion, accion_inmediata: nc.accion_inmediata || '', causa_raiz: nc.causa_raiz || '',
      accion_correctiva: nc.accion_correctiva || '', responsable: nc.responsable || '',
      fecha_compromiso: nc.fecha_compromiso || '', fecha_cierre: nc.fecha_cierre || '',
      estado: nc.estado, eficacia: nc.eficacia || '', observaciones: nc.observaciones || '',
    });
    setEditId(nc.id); setDetalle(null); setModal(true);
  }
  async function guardar(e) {
    e.preventDefault(); setGuardando(true);
    const payload = { ...form, eficacia: form.eficacia || null, fecha_cierre: form.fecha_cierre || null, fecha_compromiso: form.fecha_compromiso || null };
    await fetch(editId ? `/api/sgi/no-conformidades/${editId}` : '/api/sgi/no-conformidades', {
      method: editId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    });
    setGuardando(false); setModal(false); cargar();
  }
  async function eliminar(id) {
    if (!confirm('¿Eliminar esta no conformidad?')) return;
    await fetch(`/api/sgi/no-conformidades/${id}`, { method: 'DELETE' }); cargar();
  }

  const listFiltrada = lista.filter(nc => {
    if (filtroEstado !== 'todos' && nc.estado !== filtroEstado) return false;
    if (filtroNorma !== 'todos' && nc.norma_sgi !== filtroNorma) return false;
    return true;
  });

  const porEstado = (est) => lista.filter(nc => nc.estado === est).length;

  const fld = (lbl, val) => val ? (
    <div style={{ marginBottom: 10 }}>
      <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.4 }}>{lbl}</p>
      <p style={{ margin: '3px 0 0', fontSize: 13, color: '#1e293b', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{val}</p>
    </div>
  ) : null;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>No Conformidades — Cláusula 10.2</h3>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748b' }}>Sistema CAPA · ISO 9001 / 14001 / 45001 · {lista.length} registros</p>
        </div>
        <button onClick={abrirNueva} style={btnPrimario}>+ Nueva NC</button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 20 }}>
        {ESTADOS.map(est => {
          const cfg = ESTADO_CFG[est];
          return (
            <div key={est} style={{ backgroundColor: cfg.bg, borderRadius: 10, padding: '12px 14px', border: `1.5px solid ${cfg.border}`, cursor: 'pointer' }}
              onClick={() => setFiltroEstado(filtroEstado === est ? 'todos' : est)}>
              <p style={{ margin: 0, fontSize: 22, fontWeight: 900, color: cfg.color }}>{porEstado(est)}</p>
              <p style={{ margin: '3px 0 0', fontSize: 11, color: cfg.color, fontWeight: 600 }}>{est}</p>
            </div>
          );
        })}
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>Norma:</span>
        {[{ id: 'todos', label: 'Todas' }, ...Object.entries(NORMA_CFG).map(([id, c]) => ({ id, label: c.label }))].map(f => (
          <button key={f.id} onClick={() => setFiltroNorma(f.id)}
            style={{ padding: '4px 12px', borderRadius: 99, fontSize: 11, fontWeight: 600, border: '1.5px solid',
              borderColor: filtroNorma === f.id ? '#1e3a8a' : '#e2e8f0',
              backgroundColor: filtroNorma === f.id ? '#1e3a8a' : '#fff',
              color: filtroNorma === f.id ? '#fff' : '#475569', cursor: 'pointer' }}>
            {f.label}
          </button>
        ))}
        {filtroEstado !== 'todos' && (
          <button onClick={() => setFiltroEstado('todos')} style={{ padding: '4px 12px', borderRadius: 99, fontSize: 11, fontWeight: 600, border: '1.5px solid #e2e8f0', backgroundColor: '#fff', color: '#dc2626', cursor: 'pointer' }}>
            ✕ Estado: {filtroEstado}
          </button>
        )}
      </div>

      {/* Tabla */}
      <div style={{ overflowX: 'auto', borderRadius: 12, border: '1.5px solid #e2e8f0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc' }}>
              {['Código','Fecha','Origen','Norma','Descripción (resumen)','Responsable','Compromiso','Estado','Eficacia','Acciones'].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: '#64748b', whiteSpace: 'nowrap', borderBottom: '1.5px solid #e2e8f0' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {listFiltrada.map((nc, i) => {
              const ecfg = ESTADO_CFG[nc.estado] || ESTADO_CFG['Abierta'];
              const ncfg = NORMA_CFG[nc.norma_sgi] || NORMA_CFG['9001'];
              return (
                <tr key={nc.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                  <td style={tdStyle}><span style={{ fontWeight: 700, color: '#1e3a8a' }}>{nc.codigo}</span></td>
                  <td style={tdStyle}>{nc.fecha_deteccion}</td>
                  <td style={tdStyle}><span style={{ whiteSpace: 'nowrap' }}>{nc.origen}</span></td>
                  <td style={tdStyle}>
                    <span style={{ padding: '2px 7px', borderRadius: 99, fontSize: 10, fontWeight: 700, backgroundColor: ncfg.bg, color: ncfg.color }}>{ncfg.label}</span>
                  </td>
                  <td style={{ ...tdStyle, maxWidth: 200 }}>
                    <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={nc.descripcion}>{nc.descripcion}</span>
                  </td>
                  <td style={tdStyle}>{nc.responsable || '—'}</td>
                  <td style={tdStyle}>{nc.fecha_compromiso || '—'}</td>
                  <td style={tdStyle}>
                    <span style={{ padding: '3px 8px', borderRadius: 99, fontSize: 10, fontWeight: 700, backgroundColor: ecfg.bg, color: ecfg.color, border: `1px solid ${ecfg.border}` }}>{nc.estado}</span>
                  </td>
                  <td style={tdStyle}>
                    {nc.eficacia ? <span style={{ padding: '2px 6px', borderRadius: 4, fontSize: 10, fontWeight: 700, backgroundColor: nc.eficacia === 'Eficaz' ? '#dcfce7' : '#fee2e2', color: nc.eficacia === 'Eficaz' ? '#16a34a' : '#dc2626' }}>{nc.eficacia}</span> : '—'}
                  </td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', gap: 3 }}>
                      <button onClick={() => setDetalle(nc)} style={btnIcono} title="Ver">👁</button>
                      <button onClick={() => abrirEditar(nc)} style={btnIcono} title="Editar">✏️</button>
                      <button onClick={() => eliminar(nc.id)} style={btnIcono} title="Eliminar">🗑️</button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {listFiltrada.length === 0 && (
              <tr><td colSpan={10} style={{ padding: 24, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>Sin no conformidades con los filtros seleccionados</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal detalle */}
      {detalle && (
        <div style={overlay}>
          <div style={{ ...modalBox, maxWidth: 620 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
              <div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                  <span style={{ ...badge(NORMA_CFG[detalle.norma_sgi]) }}>{NORMA_CFG[detalle.norma_sgi]?.label}</span>
                  <span style={{ ...badge(ESTADO_CFG[detalle.estado]) }}>{detalle.estado}</span>
                </div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>{detalle.codigo}</h3>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: '#64748b' }}>{detalle.origen} · {detalle.fecha_deteccion}</p>
              </div>
              <button onClick={() => setDetalle(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8' }}>✕</button>
            </div>
            <div style={{ borderLeft: '3px solid #e2e8f0', paddingLeft: 14 }}>
              {fld('Descripción de la No Conformidad', detalle.descripcion)}
              {fld('Acción inmediata', detalle.accion_inmediata)}
              {fld('Análisis de causa raíz', detalle.causa_raiz)}
              {fld('Acción correctiva (CAPA)', detalle.accion_correctiva)}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12, borderTop: '1px solid #f1f5f9', paddingTop: 12 }}>
              {fld('Responsable', detalle.responsable)}
              {fld('Fecha compromiso', detalle.fecha_compromiso)}
              {fld('Fecha de cierre', detalle.fecha_cierre)}
              {fld('Eficacia de la acción', detalle.eficacia)}
              {fld('Observaciones', detalle.observaciones)}
            </div>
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
            <h3 style={{ margin: '0 0 18px', fontSize: 16, fontWeight: 800, color: '#1e293b' }}>{editId ? 'Editar No Conformidad' : 'Nueva No Conformidad'}</h3>
            <form onSubmit={guardar}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 13 }}>
                <div>
                  <label style={estiloLabel}>Código *</label>
                  <input required value={form.codigo} onChange={e => setForm(p => ({ ...p, codigo: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Fecha detección *</label>
                  <input required type="date" value={form.fecha_deteccion} onChange={e => setForm(p => ({ ...p, fecha_deteccion: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Norma SGI *</label>
                  <select value={form.norma_sgi} onChange={e => setForm(p => ({ ...p, norma_sgi: e.target.value }))} style={estiloInput}>
                    <option value="9001">ISO 9001</option><option value="14001">ISO 14001</option><option value="45001">ISO 45001</option>
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Origen *</label>
                  <select value={form.origen} onChange={e => setForm(p => ({ ...p, origen: e.target.value }))} style={estiloInput}>
                    {ORIGENES.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Descripción de la NC *</label>
                  <textarea required rows={3} value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))} style={{ ...estiloInput, resize: 'vertical' }} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Acción inmediata</label>
                  <textarea rows={2} value={form.accion_inmediata} onChange={e => setForm(p => ({ ...p, accion_inmediata: e.target.value }))} style={{ ...estiloInput, resize: 'vertical' }} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Causa raíz (análisis)</label>
                  <textarea rows={2} value={form.causa_raiz} onChange={e => setForm(p => ({ ...p, causa_raiz: e.target.value }))} style={{ ...estiloInput, resize: 'vertical' }} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Acción correctiva (CAPA)</label>
                  <textarea rows={2} value={form.accion_correctiva} onChange={e => setForm(p => ({ ...p, accion_correctiva: e.target.value }))} style={{ ...estiloInput, resize: 'vertical' }} />
                </div>
                <div>
                  <label style={estiloLabel}>Responsable</label>
                  <input value={form.responsable} onChange={e => setForm(p => ({ ...p, responsable: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Fecha compromiso</label>
                  <input type="date" value={form.fecha_compromiso} onChange={e => setForm(p => ({ ...p, fecha_compromiso: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Estado *</label>
                  <select value={form.estado} onChange={e => setForm(p => ({ ...p, estado: e.target.value }))} style={estiloInput}>
                    {ESTADOS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                {form.estado === 'Cerrada' && (
                  <>
                    <div>
                      <label style={estiloLabel}>Fecha cierre</label>
                      <input type="date" value={form.fecha_cierre} onChange={e => setForm(p => ({ ...p, fecha_cierre: e.target.value }))} style={estiloInput} />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={estiloLabel}>Eficacia de la acción correctiva</label>
                      <select value={form.eficacia} onChange={e => setForm(p => ({ ...p, eficacia: e.target.value }))} style={estiloInput}>
                        <option value="">— Sin evaluar —</option>
                        {EFICACIAS.map(ef => <option key={ef}>{ef}</option>)}
                      </select>
                    </div>
                  </>
                )}
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Observaciones</label>
                  <textarea rows={2} value={form.observaciones} onChange={e => setForm(p => ({ ...p, observaciones: e.target.value }))} style={{ ...estiloInput, resize: 'vertical' }} />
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

const badge = (cfg) => ({ padding: '3px 9px', borderRadius: 99, fontSize: 10, fontWeight: 700, backgroundColor: cfg?.bg, color: cfg?.color });
const tdStyle = { padding: '10px 12px', borderBottom: '1px solid #f1f5f9', verticalAlign: 'middle', fontSize: 12, color: '#1e293b' };
const overlay = { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 };
const modalBox = { backgroundColor: '#fff', borderRadius: 14, padding: 28, width: '100%', maxHeight: '92vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' };
const btnPrimario = { padding: '9px 20px', borderRadius: 9, border: 'none', backgroundColor: '#1e3a8a', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' };
const btnSecundario = { padding: '9px 20px', borderRadius: 9, border: '1.5px solid #e2e8f0', backgroundColor: '#fff', color: '#475569', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
const btnIcono = { background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, padding: '0 2px' };
const estiloLabel = { display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 5 };
const estiloInput = { width: '100%', borderRadius: 8, border: '1.5px solid #e2e8f0', padding: '8px 12px', fontSize: 13, outline: 'none', fontFamily: 'inherit', color: '#1e293b', boxSizing: 'border-box' };
