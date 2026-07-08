import { useEffect, useState } from 'react';

const ESTADO_CFG = {
  'Planificada': { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' },
  'En proceso':  { bg: '#fef9c3', color: '#ca8a04', border: '#fde68a' },
  'Completada':  { bg: '#dcfce7', color: '#16a34a', border: '#86efac' },
  'Cancelada':   { bg: '#f1f5f9', color: '#64748b', border: '#cbd5e1' },
};

const NORMA_CFG = {
  'Todas':  { bg: '#f5f3ff', color: '#7c3aed' },
  '9001':   { bg: '#eff6ff', color: '#1e3a8a' },
  '14001':  { bg: '#f0fdf4', color: '#166534' },
  '45001':  { bg: '#fff7ed', color: '#7c2d12' },
};

const TIPOS    = ['Interna', 'Externa'];
const ESTADOS  = ['Planificada', 'En proceso', 'Completada', 'Cancelada'];
const NORMAS   = ['Todas', '9001', '14001', '45001'];

const VACIO = {
  codigo: '', tipo: 'Interna', norma_sgi: 'Todas', alcance: '', criterios: '',
  auditor: '', area_auditada: '', fecha_planificada: '', fecha_realizada: '',
  estado: 'Planificada', n_nc: 0, n_observaciones: 0, n_oportunidades: 0, conclusion: '',
};

function generarCodigo() {
  return `AUD-${new Date().getFullYear()}-0${Math.floor(Math.random() * 9) + 1}`;
}

export default function AuditoriasInternas() {
  const [lista, setLista] = useState([]);
  const [modal, setModal] = useState(false);
  const [detalle, setDetalle] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [editId, setEditId] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState('todos');

  useEffect(() => { cargar(); }, []);
  function cargar() { fetch('/api/sgi/auditorias').then(r => r.json()).then(setLista); }

  function abrirNuevo() {
    setForm({ ...VACIO, codigo: generarCodigo(), fecha_planificada: new Date().toISOString().slice(0, 10) });
    setEditId(null); setModal(true);
  }
  function abrirEditar(a) {
    setForm({
      codigo: a.codigo, tipo: a.tipo, norma_sgi: a.norma_sgi, alcance: a.alcance || '',
      criterios: a.criterios || '', auditor: a.auditor || '', area_auditada: a.area_auditada || '',
      fecha_planificada: a.fecha_planificada || '', fecha_realizada: a.fecha_realizada || '',
      estado: a.estado, n_nc: a.n_nc || 0, n_observaciones: a.n_observaciones || 0,
      n_oportunidades: a.n_oportunidades || 0, conclusion: a.conclusion || '',
    });
    setEditId(a.id); setDetalle(null); setModal(true);
  }
  async function guardar(e) {
    e.preventDefault(); setGuardando(true);
    const payload = { ...form, n_nc: parseInt(form.n_nc) || 0, n_observaciones: parseInt(form.n_observaciones) || 0, n_oportunidades: parseInt(form.n_oportunidades) || 0 };
    await fetch(editId ? `/api/sgi/auditorias/${editId}` : '/api/sgi/auditorias', {
      method: editId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    });
    setGuardando(false); setModal(false); cargar();
  }
  async function eliminar(id) {
    if (!confirm('¿Eliminar esta auditoría?')) return;
    await fetch(`/api/sgi/auditorias/${id}`, { method: 'DELETE' }); cargar();
  }

  const filtrada = filtroEstado === 'todos' ? lista : lista.filter(a => a.estado === filtroEstado);
  const porEstado = (est) => lista.filter(a => a.estado === est).length;
  const totalNC = lista.reduce((s, a) => s + (a.n_nc || 0), 0);
  const totalObs = lista.reduce((s, a) => s + (a.n_observaciones || 0), 0);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>Auditorías Internas — Cláusula 9.2</h3>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748b' }}>ISO 9001 / 14001 / 45001 · {lista.length} auditorías · {totalNC} NC detectadas · {totalObs} observaciones</p>
        </div>
        <button onClick={abrirNuevo} style={btnPrimario}>+ Nueva auditoría</button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginBottom: 20 }}>
        {ESTADOS.map(est => {
          const cfg = ESTADO_CFG[est];
          return (
            <div key={est} style={{ backgroundColor: cfg.bg, border: `1.5px solid ${cfg.border}`, borderRadius: 10, padding: '12px 14px', cursor: 'pointer' }}
              onClick={() => setFiltroEstado(filtroEstado === est ? 'todos' : est)}>
              <p style={{ margin: 0, fontSize: 22, fontWeight: 900, color: cfg.color }}>{porEstado(est)}</p>
              <p style={{ margin: '3px 0 0', fontSize: 11, color: cfg.color, fontWeight: 600 }}>{est}</p>
            </div>
          );
        })}
      </div>

      {filtroEstado !== 'todos' && (
        <div style={{ marginBottom: 12 }}>
          <button onClick={() => setFiltroEstado('todos')} style={{ padding: '4px 12px', borderRadius: 99, fontSize: 11, fontWeight: 600, border: '1.5px solid #e2e8f0', backgroundColor: '#fff', color: '#dc2626', cursor: 'pointer' }}>
            ✕ Filtro: {filtroEstado}
          </button>
        </div>
      )}

      {/* Tabla */}
      <div style={{ overflowX: 'auto', borderRadius: 12, border: '1.5px solid #e2e8f0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc' }}>
              {['Código','Tipo','Norma','Área auditada','Auditor','Fecha plan.','Fecha real.','NC','Obs.','OP','Estado','Acciones'].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: '#64748b', whiteSpace: 'nowrap', borderBottom: '1.5px solid #e2e8f0' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtrada.map((a, i) => {
              const ecfg = ESTADO_CFG[a.estado] || ESTADO_CFG['Planificada'];
              const ncfg = NORMA_CFG[a.norma_sgi] || NORMA_CFG['Todas'];
              return (
                <tr key={a.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                  <td style={tdStyle}><span style={{ fontWeight: 700, color: '#7c3aed' }}>{a.codigo}</span></td>
                  <td style={tdStyle}>{a.tipo}</td>
                  <td style={tdStyle}>
                    <span style={{ padding: '2px 7px', borderRadius: 99, fontSize: 10, fontWeight: 700, backgroundColor: ncfg.bg, color: ncfg.color }}>
                      {a.norma_sgi === 'Todas' ? 'Integrada' : `ISO ${a.norma_sgi}`}
                    </span>
                  </td>
                  <td style={{ ...tdStyle, maxWidth: 160 }}>
                    <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.area_auditada || '—'}</span>
                  </td>
                  <td style={tdStyle}>{a.auditor || '—'}</td>
                  <td style={tdStyle}>{a.fecha_planificada || '—'}</td>
                  <td style={tdStyle}>{a.fecha_realizada || '—'}</td>
                  <td style={{ ...tdStyle, textAlign: 'center', color: a.n_nc > 0 ? '#dc2626' : '#94a3b8', fontWeight: a.n_nc > 0 ? 800 : 400 }}>{a.n_nc}</td>
                  <td style={{ ...tdStyle, textAlign: 'center', color: a.n_observaciones > 0 ? '#ca8a04' : '#94a3b8' }}>{a.n_observaciones}</td>
                  <td style={{ ...tdStyle, textAlign: 'center', color: a.n_oportunidades > 0 ? '#16a34a' : '#94a3b8' }}>{a.n_oportunidades}</td>
                  <td style={tdStyle}>
                    <span style={{ padding: '3px 8px', borderRadius: 99, fontSize: 10, fontWeight: 700, backgroundColor: ecfg.bg, color: ecfg.color, border: `1px solid ${ecfg.border}` }}>{a.estado}</span>
                  </td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', gap: 3 }}>
                      <button onClick={() => setDetalle(a)} style={btnIcono} title="Ver">👁</button>
                      <button onClick={() => abrirEditar(a)} style={btnIcono} title="Editar">✏️</button>
                      <button onClick={() => eliminar(a.id)} style={btnIcono} title="Eliminar">🗑️</button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtrada.length === 0 && (
              <tr><td colSpan={12} style={{ padding: 24, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>Sin auditorías registradas</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal detalle */}
      {detalle && (
        <div style={overlay}>
          <div style={{ ...modalBox, maxWidth: 620 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
                  <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: 10, fontWeight: 700, backgroundColor: NORMA_CFG[detalle.norma_sgi]?.bg, color: NORMA_CFG[detalle.norma_sgi]?.color }}>
                    {detalle.norma_sgi === 'Todas' ? 'Auditoría Integrada' : `ISO ${detalle.norma_sgi}`}
                  </span>
                  <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: 10, fontWeight: 700, backgroundColor: ESTADO_CFG[detalle.estado]?.bg, color: ESTADO_CFG[detalle.estado]?.color }}>
                    {detalle.estado}
                  </span>
                  <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: 10, fontWeight: 700, backgroundColor: '#f1f5f9', color: '#64748b' }}>{detalle.tipo}</span>
                </div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>{detalle.codigo}</h3>
              </div>
              <button onClick={() => setDetalle(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8' }}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
              {[
                { l: 'Auditor / Equipo', v: detalle.auditor },
                { l: 'Área auditada', v: detalle.area_auditada },
                { l: 'Fecha planificada', v: detalle.fecha_planificada },
                { l: 'Fecha realizada', v: detalle.fecha_realizada },
              ].filter(f => f.v).map(({ l, v }) => (
                <div key={l}>
                  <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>{l}</p>
                  <p style={{ margin: '2px 0 0', fontSize: 13, color: '#1e293b' }}>{v}</p>
                </div>
              ))}
            </div>

            {(detalle.n_nc > 0 || detalle.n_observaciones > 0 || detalle.n_oportunidades > 0) && (
              <div style={{ display: 'flex', gap: 12, marginBottom: 16, padding: '12px 16px', backgroundColor: '#f8fafc', borderRadius: 10 }}>
                {[
                  { label: 'No Conformidades', val: detalle.n_nc, color: '#dc2626' },
                  { label: 'Observaciones', val: detalle.n_observaciones, color: '#ca8a04' },
                  { label: 'Oportunidades', val: detalle.n_oportunidades, color: '#16a34a' },
                ].map(h => (
                  <div key={h.label} style={{ textAlign: 'center', flex: 1 }}>
                    <p style={{ margin: 0, fontSize: 22, fontWeight: 900, color: h.color }}>{h.val}</p>
                    <p style={{ margin: '2px 0 0', fontSize: 10, color: '#64748b' }}>{h.label}</p>
                  </div>
                ))}
              </div>
            )}

            {[
              { label: 'Alcance', val: detalle.alcance },
              { label: 'Criterios de auditoría', val: detalle.criterios },
              { label: 'Conclusión / Resultado', val: detalle.conclusion },
            ].filter(f => f.val).map(({ label, val }) => (
              <div key={label} style={{ marginBottom: 12 }}>
                <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.4 }}>{label}</p>
                <p style={{ margin: '3px 0 0', fontSize: 12, color: '#1e293b', lineHeight: 1.5 }}>{val}</p>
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
          <div style={{ ...modalBox, maxWidth: 660 }}>
            <h3 style={{ margin: '0 0 18px', fontSize: 16, fontWeight: 800, color: '#1e293b' }}>{editId ? 'Editar auditoría' : 'Nueva auditoría'}</h3>
            <form onSubmit={guardar}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 13 }}>
                <div>
                  <label style={estiloLabel}>Código *</label>
                  <input required value={form.codigo} onChange={e => setForm(p => ({ ...p, codigo: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Tipo *</label>
                  <select value={form.tipo} onChange={e => setForm(p => ({ ...p, tipo: e.target.value }))} style={estiloInput}>
                    {TIPOS.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label style={estiloLabel}>Norma *</label>
                  <select value={form.norma_sgi} onChange={e => setForm(p => ({ ...p, norma_sgi: e.target.value }))} style={estiloInput}>
                    {NORMAS.map(n => <option key={n} value={n}>{n === 'Todas' ? 'Integrada (todas)' : `ISO ${n}`}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Alcance</label>
                  <textarea rows={2} value={form.alcance} onChange={e => setForm(p => ({ ...p, alcance: e.target.value }))} style={{ ...estiloInput, resize: 'vertical' }} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Criterios de auditoría</label>
                  <input value={form.criterios} onChange={e => setForm(p => ({ ...p, criterios: e.target.value }))} style={estiloInput} placeholder="Normas, cláusulas, procedimientos aplicables" />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Auditor / Equipo auditor</label>
                  <input value={form.auditor} onChange={e => setForm(p => ({ ...p, auditor: e.target.value }))} style={estiloInput} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Área auditada</label>
                  <input value={form.area_auditada} onChange={e => setForm(p => ({ ...p, area_auditada: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Fecha planificada</label>
                  <input type="date" value={form.fecha_planificada} onChange={e => setForm(p => ({ ...p, fecha_planificada: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Fecha realizada</label>
                  <input type="date" value={form.fecha_realizada} onChange={e => setForm(p => ({ ...p, fecha_realizada: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Estado *</label>
                  <select value={form.estado} onChange={e => setForm(p => ({ ...p, estado: e.target.value }))} style={estiloInput}>
                    {ESTADOS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                {form.estado === 'Completada' && (
                  <>
                    <div>
                      <label style={estiloLabel}>N° No Conformidades</label>
                      <input type="number" min={0} value={form.n_nc} onChange={e => setForm(p => ({ ...p, n_nc: e.target.value }))} style={estiloInput} />
                    </div>
                    <div>
                      <label style={estiloLabel}>N° Observaciones</label>
                      <input type="number" min={0} value={form.n_observaciones} onChange={e => setForm(p => ({ ...p, n_observaciones: e.target.value }))} style={estiloInput} />
                    </div>
                    <div>
                      <label style={estiloLabel}>N° Oportunidades mejora</label>
                      <input type="number" min={0} value={form.n_oportunidades} onChange={e => setForm(p => ({ ...p, n_oportunidades: e.target.value }))} style={estiloInput} />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={estiloLabel}>Conclusión / Resultado</label>
                      <textarea rows={4} value={form.conclusion} onChange={e => setForm(p => ({ ...p, conclusion: e.target.value }))} style={{ ...estiloInput, resize: 'vertical' }} />
                    </div>
                  </>
                )}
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
const btnPrimario = { padding: '9px 20px', borderRadius: 9, border: 'none', backgroundColor: '#7c3aed', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' };
const btnSecundario = { padding: '9px 20px', borderRadius: 9, border: '1.5px solid #e2e8f0', backgroundColor: '#fff', color: '#475569', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
const btnIcono = { background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, padding: '0 2px' };
const estiloLabel = { display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 5 };
const estiloInput = { width: '100%', borderRadius: 8, border: '1.5px solid #e2e8f0', padding: '8px 12px', fontSize: 13, outline: 'none', fontFamily: 'inherit', color: '#1e293b', boxSizing: 'border-box' };
