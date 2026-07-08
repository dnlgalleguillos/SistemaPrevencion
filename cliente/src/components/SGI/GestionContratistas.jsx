import { useEffect, useState } from 'react';

const DOC_ESTADO = {
  'Vigente':  { bg: '#dcfce7', color: '#16a34a', icono: '✓' },
  'Vencido':  { bg: '#fee2e2', color: '#dc2626', icono: '✕' },
  'Pendiente':{ bg: '#fef9c3', color: '#ca8a04', icono: '⏳' },
};

const EVAL_CFG = {
  'Aprobado':  { bg: '#dcfce7', color: '#16a34a' },
  'Observado': { bg: '#fef9c3', color: '#ca8a04' },
  'Rechazado': { bg: '#fee2e2', color: '#dc2626' },
};

const DOCS = [
  { key: 'doc_contrato',   label: 'Contrato' },
  { key: 'doc_seguro',     label: 'Seguro RC' },
  { key: 'doc_odi',        label: 'ODI firmada' },
  { key: 'doc_reglamento', label: 'Reglamento' },
  { key: 'doc_epps',       label: 'EPP cert.' },
  { key: 'doc_induccion',  label: 'Inducción' },
];

const ESTADOS_DOC = ['Vigente', 'Vencido', 'Pendiente'];
const EVALUACIONES = ['Aprobado', 'Observado', 'Rechazado'];

const VACIO = {
  empresa: '', rut: '', rubro: '', contacto: '', telefono: '', n_trabajadores: 0,
  doc_contrato: 'Pendiente', doc_seguro: 'Pendiente', doc_odi: 'Pendiente',
  doc_reglamento: 'Pendiente', doc_epps: 'Pendiente', doc_induccion: 'Pendiente',
  fecha_ingreso: '', fecha_termino: '', evaluacion: '', observaciones: '',
};

function BadgeDoc({ val }) {
  const cfg = DOC_ESTADO[val] || DOC_ESTADO['Pendiente'];
  return (
    <span title={val} style={{ width: 22, height: 22, borderRadius: '50%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 10, fontWeight: 800, backgroundColor: cfg.bg, color: cfg.color }}>
      {cfg.icono}
    </span>
  );
}

function puntajeDoc(cont) {
  return DOCS.filter(d => cont[d.key] === 'Vigente').length;
}

export default function GestionContratistas() {
  const [lista, setLista] = useState([]);
  const [modal, setModal] = useState(false);
  const [detalle, setDetalle] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [editId, setEditId] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [filtroEval, setFiltroEval] = useState('todos');

  useEffect(() => { cargar(); }, []);
  function cargar() { fetch('/api/sgi/contratistas').then(r => r.json()).then(setLista); }

  function abrirNuevo() { setForm({ ...VACIO, fecha_ingreso: new Date().toISOString().slice(0, 10) }); setEditId(null); setModal(true); }
  function abrirEditar(c) {
    setForm({
      empresa: c.empresa, rut: c.rut || '', rubro: c.rubro || '', contacto: c.contacto || '',
      telefono: c.telefono || '', n_trabajadores: c.n_trabajadores || 0,
      doc_contrato: c.doc_contrato, doc_seguro: c.doc_seguro, doc_odi: c.doc_odi,
      doc_reglamento: c.doc_reglamento, doc_epps: c.doc_epps, doc_induccion: c.doc_induccion,
      fecha_ingreso: c.fecha_ingreso || '', fecha_termino: c.fecha_termino || '',
      evaluacion: c.evaluacion || '', observaciones: c.observaciones || '',
    });
    setEditId(c.id); setDetalle(null); setModal(true);
  }
  async function guardar(e) {
    e.preventDefault(); setGuardando(true);
    const payload = { ...form, evaluacion: form.evaluacion || null };
    await fetch(editId ? `/api/sgi/contratistas/${editId}` : '/api/sgi/contratistas', {
      method: editId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    });
    setGuardando(false); setModal(false); cargar();
  }
  async function eliminar(id) {
    if (!confirm('¿Eliminar este contratista?')) return;
    await fetch(`/api/sgi/contratistas/${id}`, { method: 'DELETE' }); cargar();
  }

  const filtrada = filtroEval === 'todos' ? lista : lista.filter(c => c.evaluacion === filtroEval);
  const totalTrabajadores = lista.reduce((s, c) => s + (c.n_trabajadores || 0), 0);
  const porEval = (ev) => lista.filter(c => c.evaluacion === ev).length;
  const sinDocVencido = lista.filter(c => DOCS.some(d => c[d.key] === 'Vencido')).length;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>Gestión de Contratistas — Cláusula 8.1.4</h3>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748b' }}>ISO 45001:2018 · {lista.length} empresas · {totalTrabajadores} trabajadores externos</p>
        </div>
        <button onClick={abrirNuevo} style={btnPrimario}>+ Nuevo contratista</button>
      </div>

      {/* KPI cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10, marginBottom: 20 }}>
        <div style={{ backgroundColor: '#fffbeb', border: '1.5px solid #fde68a', borderRadius: 10, padding: '12px 14px' }}>
          <p style={{ margin: 0, fontSize: 22, fontWeight: 900, color: '#92400e' }}>{lista.length}</p>
          <p style={{ margin: '3px 0 0', fontSize: 11, color: '#92400e', fontWeight: 600 }}>Total contratistas</p>
        </div>
        {EVALUACIONES.map(ev => {
          const cfg = EVAL_CFG[ev];
          return (
            <div key={ev} style={{ backgroundColor: cfg.bg, borderRadius: 10, padding: '12px 14px', border: '1.5px solid', borderColor: cfg.bg, cursor: 'pointer' }}
              onClick={() => setFiltroEval(filtroEval === ev ? 'todos' : ev)}>
              <p style={{ margin: 0, fontSize: 22, fontWeight: 900, color: cfg.color }}>{porEval(ev)}</p>
              <p style={{ margin: '3px 0 0', fontSize: 11, color: cfg.color, fontWeight: 600 }}>{ev}</p>
            </div>
          );
        })}
        <div style={{ backgroundColor: sinDocVencido > 0 ? '#fee2e2' : '#f0fdf4', borderRadius: 10, padding: '12px 14px', border: '1.5px solid', borderColor: sinDocVencido > 0 ? '#fca5a5' : '#86efac' }}>
          <p style={{ margin: 0, fontSize: 22, fontWeight: 900, color: sinDocVencido > 0 ? '#dc2626' : '#16a34a' }}>{sinDocVencido}</p>
          <p style={{ margin: '3px 0 0', fontSize: 11, color: sinDocVencido > 0 ? '#dc2626' : '#16a34a', fontWeight: 600 }}>Con docs vencidos</p>
        </div>
      </div>

      {filtroEval !== 'todos' && (
        <div style={{ marginBottom: 12 }}>
          <button onClick={() => setFiltroEval('todos')} style={{ padding: '4px 12px', borderRadius: 99, fontSize: 11, fontWeight: 600, border: '1.5px solid #e2e8f0', backgroundColor: '#fff', color: '#dc2626', cursor: 'pointer' }}>
            ✕ Filtro: {filtroEval}
          </button>
        </div>
      )}

      {/* Tabla contratistas */}
      <div style={{ overflowX: 'auto', borderRadius: 12, border: '1.5px solid #e2e8f0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc' }}>
              {['Empresa','Rubro','RUT','Trabaj.','Documentación (6 requeridos)','Habilitación','Acciones'].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: '#64748b', whiteSpace: 'nowrap', borderBottom: '1.5px solid #e2e8f0' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtrada.map((c, i) => {
              const ecfg = EVAL_CFG[c.evaluacion];
              const pts = puntajeDoc(c);
              const hayVencido = DOCS.some(d => c[d.key] === 'Vencido');
              return (
                <tr key={c.id} style={{ backgroundColor: hayVencido ? '#fff7ed' : i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                  <td style={tdStyle}>
                    <p style={{ margin: 0, fontWeight: 700, color: '#1e293b' }}>{c.empresa}</p>
                    {c.contacto && <p style={{ margin: '2px 0 0', fontSize: 11, color: '#94a3b8' }}>{c.contacto}</p>}
                  </td>
                  <td style={tdStyle}>{c.rubro || '—'}</td>
                  <td style={tdStyle}>{c.rut || '—'}</td>
                  <td style={{ ...tdStyle, textAlign: 'center' }}>{c.n_trabajadores}</td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }}>
                      {DOCS.map(d => (
                        <div key={d.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                          <BadgeDoc val={c[d.key]} />
                          <span style={{ fontSize: 8, color: '#94a3b8' }}>{d.label.split(' ')[0]}</span>
                        </div>
                      ))}
                      <span style={{ fontSize: 11, fontWeight: 700, color: pts === 6 ? '#16a34a' : pts >= 4 ? '#ca8a04' : '#dc2626', marginLeft: 6 }}>{pts}/6</span>
                    </div>
                  </td>
                  <td style={tdStyle}>
                    {ecfg ? (
                      <span style={{ padding: '3px 8px', borderRadius: 99, fontSize: 10, fontWeight: 700, backgroundColor: ecfg.bg, color: ecfg.color }}>{c.evaluacion}</span>
                    ) : (
                      <span style={{ fontSize: 11, color: '#94a3b8' }}>Sin evaluar</span>
                    )}
                  </td>
                  <td style={tdStyle}>
                    <div style={{ display: 'flex', gap: 3 }}>
                      <button onClick={() => setDetalle(c)} style={btnIcono} title="Ver">👁</button>
                      <button onClick={() => abrirEditar(c)} style={btnIcono} title="Editar">✏️</button>
                      <button onClick={() => eliminar(c.id)} style={btnIcono} title="Eliminar">🗑️</button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtrada.length === 0 && (
              <tr><td colSpan={7} style={{ padding: 24, textAlign: 'center', color: '#94a3b8', fontSize: 13 }}>Sin contratistas registrados</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal detalle */}
      {detalle && (
        <div style={overlay}>
          <div style={{ ...modalBox, maxWidth: 600 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>{detalle.empresa}</h3>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: '#64748b' }}>{detalle.rubro} {detalle.rut ? `· RUT ${detalle.rut}` : ''}</p>
              </div>
              <button onClick={() => setDetalle(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8' }}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 16 }}>
              {[
                { l: 'Contacto', v: detalle.contacto },
                { l: 'Teléfono', v: detalle.telefono },
                { l: 'N° trabajadores', v: detalle.n_trabajadores },
                { l: 'Fecha ingreso', v: detalle.fecha_ingreso },
                { l: 'Fecha término', v: detalle.fecha_termino },
                { l: 'Evaluación', v: detalle.evaluacion },
              ].filter(f => f.v).map(({ l, v }) => (
                <div key={l}>
                  <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>{l}</p>
                  <p style={{ margin: '2px 0 0', fontSize: 13, color: '#1e293b' }}>{v}</p>
                </div>
              ))}
            </div>

            <h4 style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 700, color: '#475569' }}>Estado documentación requerida</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
              {DOCS.map(d => {
                const val = detalle[d.key];
                const cfg = DOC_ESTADO[val] || DOC_ESTADO['Pendiente'];
                return (
                  <div key={d.key} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', backgroundColor: cfg.bg, borderRadius: 8 }}>
                    <span style={{ fontSize: 14, color: cfg.color, fontWeight: 800 }}>{cfg.icono}</span>
                    <div>
                      <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: cfg.color }}>{d.label}</p>
                      <p style={{ margin: 0, fontSize: 10, color: cfg.color, opacity: 0.8 }}>{val}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {detalle.observaciones && (
              <div>
                <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>Observaciones</p>
                <p style={{ margin: '4px 0 0', fontSize: 13, color: '#1e293b', lineHeight: 1.5 }}>{detalle.observaciones}</p>
              </div>
            )}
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
            <h3 style={{ margin: '0 0 18px', fontSize: 16, fontWeight: 800, color: '#1e293b' }}>{editId ? 'Editar contratista' : 'Nuevo contratista'}</h3>
            <form onSubmit={guardar}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 13 }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Nombre de la empresa *</label>
                  <input required value={form.empresa} onChange={e => setForm(p => ({ ...p, empresa: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>RUT empresa</label>
                  <input value={form.rut} onChange={e => setForm(p => ({ ...p, rut: e.target.value }))} style={estiloInput} placeholder="76.XXX.XXX-X" />
                </div>
                <div>
                  <label style={estiloLabel}>Rubro / Especialidad</label>
                  <input value={form.rubro} onChange={e => setForm(p => ({ ...p, rubro: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Contacto</label>
                  <input value={form.contacto} onChange={e => setForm(p => ({ ...p, contacto: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Teléfono</label>
                  <input value={form.telefono} onChange={e => setForm(p => ({ ...p, telefono: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>N° trabajadores</label>
                  <input type="number" min={0} value={form.n_trabajadores} onChange={e => setForm(p => ({ ...p, n_trabajadores: parseInt(e.target.value) || 0 }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Evaluación</label>
                  <select value={form.evaluacion} onChange={e => setForm(p => ({ ...p, evaluacion: e.target.value }))} style={estiloInput}>
                    <option value="">— Sin evaluar —</option>
                    {EVALUACIONES.map(ev => <option key={ev}>{ev}</option>)}
                  </select>
                </div>
                <div>
                  <label style={estiloLabel}>Fecha ingreso</label>
                  <input type="date" value={form.fecha_ingreso} onChange={e => setForm(p => ({ ...p, fecha_ingreso: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Fecha término</label>
                  <input type="date" value={form.fecha_termino} onChange={e => setForm(p => ({ ...p, fecha_termino: e.target.value }))} style={estiloInput} />
                </div>
              </div>

              <h4 style={{ margin: '18px 0 12px', fontSize: 13, fontWeight: 700, color: '#475569', borderTop: '1px solid #f1f5f9', paddingTop: 14 }}>Estado documentación requerida</h4>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                {DOCS.map(d => (
                  <div key={d.key}>
                    <label style={estiloLabel}>{d.label}</label>
                    <select value={form[d.key]} onChange={e => setForm(p => ({ ...p, [d.key]: e.target.value }))} style={{ ...estiloInput, backgroundColor: DOC_ESTADO[form[d.key]]?.bg || '#fff' }}>
                      {ESTADOS_DOC.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                ))}
              </div>

              <div style={{ marginTop: 14 }}>
                <label style={estiloLabel}>Observaciones</label>
                <textarea rows={3} value={form.observaciones} onChange={e => setForm(p => ({ ...p, observaciones: e.target.value }))} style={{ ...estiloInput, resize: 'vertical' }} />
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
const btnPrimario = { padding: '9px 20px', borderRadius: 9, border: 'none', backgroundColor: '#7c2d12', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' };
const btnSecundario = { padding: '9px 20px', borderRadius: 9, border: '1.5px solid #e2e8f0', backgroundColor: '#fff', color: '#475569', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
const btnIcono = { background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, padding: '0 2px' };
const estiloLabel = { display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 5 };
const estiloInput = { width: '100%', borderRadius: 8, border: '1.5px solid #e2e8f0', padding: '8px 12px', fontSize: 13, outline: 'none', fontFamily: 'inherit', color: '#1e293b', boxSizing: 'border-box' };
