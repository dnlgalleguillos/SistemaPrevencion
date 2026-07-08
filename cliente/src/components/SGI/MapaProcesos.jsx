import { useEffect, useState } from 'react';

const TIPO_CFG = {
  'Estratégico': { color: '#1e3a8a', bg: '#eff6ff', border: '#bfdbfe', icono: '🎯' },
  'Operativo':   { color: '#166534', bg: '#f0fdf4', border: '#bbf7d0', icono: '⚙' },
  'Apoyo':       { color: '#6b21a8', bg: '#faf5ff', border: '#e9d5ff', icono: '🔧' },
};

const VACIO = { nombre: '', tipo: 'Operativo', descripcion: '', objetivo: '', entradas: '', salidas: '', indicador: '', responsable: '' };

export default function MapaProcesos() {
  const [lista, setLista] = useState([]);
  const [modal, setModal] = useState(false);
  const [detalle, setDetalle] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [editId, setEditId] = useState(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { fetch('/api/sgi/procesos').then(r => r.json()).then(setLista); }, []);

  function cargar() { fetch('/api/sgi/procesos').then(r => r.json()).then(setLista); }
  function abrirNuevo() { setForm(VACIO); setEditId(null); setDetalle(null); setModal(true); }
  function abrirEditar(p) {
    setForm({ nombre: p.nombre, tipo: p.tipo, descripcion: p.descripcion || '', objetivo: p.objetivo || '', entradas: p.entradas || '', salidas: p.salidas || '', indicador: p.indicador || '', responsable: p.responsable || '' });
    setEditId(p.id); setDetalle(null); setModal(true);
  }
  async function guardar(e) {
    e.preventDefault(); setGuardando(true);
    await fetch(editId ? `/api/sgi/procesos/${editId}` : '/api/sgi/procesos', {
      method: editId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
    });
    setGuardando(false); setModal(false); cargar();
  }
  async function eliminar(id) {
    if (!confirm('¿Eliminar este proceso?')) return;
    await fetch(`/api/sgi/procesos/${id}`, { method: 'DELETE' }); cargar();
  }

  const porTipo = (tipo) => lista.filter(p => p.tipo === tipo);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>Mapa de Procesos — Cláusula 4.4</h3>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748b' }}>ISO 9001:2015 · {lista.length} procesos identificados · Mall Calama</p>
        </div>
        <button onClick={abrirNuevo} style={btnPrimario}>+ Nuevo proceso</button>
      </div>

      {['Estratégico', 'Operativo', 'Apoyo'].map(tipo => {
        const procs = porTipo(tipo);
        const cfg = TIPO_CFG[tipo];
        return (
          <div key={tipo} style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ fontSize: 18 }}>{cfg.icono}</span>
              <h4 style={{ margin: 0, fontSize: 14, fontWeight: 800, color: cfg.color, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                Procesos {tipo}s
              </h4>
              <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 700, backgroundColor: cfg.bg, color: cfg.color }}>
                {procs.length}
              </span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
              {procs.map(p => (
                <div key={p.id} style={{ backgroundColor: cfg.bg, border: `1.5px solid ${cfg.border}`, borderRadius: 12, padding: 16, position: 'relative' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <h5 style={{ margin: 0, fontSize: 13, fontWeight: 800, color: '#1e293b', lineHeight: 1.3, flex: 1, paddingRight: 8 }}>{p.nombre}</h5>
                    <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
                      <button onClick={() => setDetalle(p)} style={btnIcono} title="Ver detalle">👁</button>
                      <button onClick={() => abrirEditar(p)} style={btnIcono} title="Editar">✏️</button>
                      <button onClick={() => eliminar(p.id)} style={btnIcono} title="Eliminar">🗑️</button>
                    </div>
                  </div>
                  {p.descripcion && <p style={{ margin: '0 0 8px', fontSize: 12, color: '#475569', lineHeight: 1.4 }}>{p.descripcion}</p>}
                  {p.indicador && (
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginTop: 8, paddingTop: 8, borderTop: `1px solid ${cfg.border}` }}>
                      <span style={{ fontSize: 11, color: cfg.color, fontWeight: 700, flexShrink: 0 }}>📊</span>
                      <p style={{ margin: 0, fontSize: 11, color: cfg.color, fontWeight: 600 }}>{p.indicador}</p>
                    </div>
                  )}
                  {p.responsable && (
                    <p style={{ margin: '6px 0 0', fontSize: 11, color: '#94a3b8' }}>👤 {p.responsable}</p>
                  )}
                </div>
              ))}
              {procs.length === 0 && (
                <div style={{ padding: '20px 16px', border: `1.5px dashed ${cfg.border}`, borderRadius: 12, textAlign: 'center' }}>
                  <p style={{ margin: 0, fontSize: 12, color: '#94a3b8' }}>Sin procesos {tipo.toLowerCase()}s registrados</p>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Modal detalle */}
      {detalle && (
        <div style={overlay}>
          <div style={{ ...modalBox, maxWidth: 560 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <span style={{ fontSize: 10, fontWeight: 700, color: TIPO_CFG[detalle.tipo]?.color, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  {TIPO_CFG[detalle.tipo]?.icono} Proceso {detalle.tipo}
                </span>
                <h3 style={{ margin: '4px 0 0', fontSize: 16, fontWeight: 800, color: '#1e293b' }}>{detalle.nombre}</h3>
              </div>
              <button onClick={() => setDetalle(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8' }}>✕</button>
            </div>
            {[
              { label: 'Descripción', val: detalle.descripcion },
              { label: 'Objetivo', val: detalle.objetivo },
              { label: 'Entradas', val: detalle.entradas },
              { label: 'Salidas', val: detalle.salidas },
              { label: 'Indicador asociado', val: detalle.indicador },
              { label: 'Responsable', val: detalle.responsable },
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
            <h3 style={{ margin: '0 0 18px', fontSize: 16, fontWeight: 800, color: '#1e293b' }}>{editId ? 'Editar proceso' : 'Nuevo proceso'}</h3>
            <form onSubmit={guardar}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Nombre del proceso *</label>
                  <input required value={form.nombre} onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))} style={estiloInput} placeholder="Nombre del proceso" />
                </div>
                <div>
                  <label style={estiloLabel}>Tipo *</label>
                  <select value={form.tipo} onChange={e => setForm(p => ({ ...p, tipo: e.target.value }))} style={estiloInput}>
                    <option>Estratégico</option><option>Operativo</option><option>Apoyo</option>
                  </select>
                </div>
                <div>
                  <label style={estiloLabel}>Responsable</label>
                  <input value={form.responsable} onChange={e => setForm(p => ({ ...p, responsable: e.target.value }))} style={estiloInput} placeholder="Dueño del proceso" />
                </div>
                {[
                  { key: 'descripcion', label: 'Descripción' },
                  { key: 'objetivo',    label: 'Objetivo del proceso' },
                  { key: 'entradas',    label: 'Entradas (inputs)' },
                  { key: 'salidas',     label: 'Salidas (outputs)' },
                  { key: 'indicador',   label: 'Indicador asociado (KPI)' },
                ].map(({ key, label }) => (
                  <div key={key} style={{ gridColumn: '1 / -1' }}>
                    <label style={estiloLabel}>{label}</label>
                    <textarea rows={2} value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))}
                      style={{ ...estiloInput, resize: 'vertical' }} placeholder={label} />
                  </div>
                ))}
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

const overlay = { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 };
const modalBox = { backgroundColor: '#fff', borderRadius: 14, padding: 28, width: '100%', maxHeight: '92vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' };
const btnPrimario = { padding: '9px 20px', borderRadius: 9, border: 'none', backgroundColor: '#1e3a8a', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' };
const btnSecundario = { padding: '9px 20px', borderRadius: 9, border: '1.5px solid #e2e8f0', backgroundColor: '#fff', color: '#475569', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
const btnIcono = { background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, padding: '0 2px' };
const estiloLabel = { display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 5 };
const estiloInput = { width: '100%', borderRadius: 8, border: '1.5px solid #e2e8f0', padding: '8px 12px', fontSize: 13, outline: 'none', fontFamily: 'inherit', color: '#1e293b', boxSizing: 'border-box' };
