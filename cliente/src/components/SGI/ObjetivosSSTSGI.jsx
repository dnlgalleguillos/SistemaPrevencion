import { useEffect, useState } from 'react';

const ESTADO_CFG = {
  'No iniciado': { bg: '#f8fafc', color: '#64748b', border: '#cbd5e1' },
  'En progreso': { bg: '#eff6ff', color: '#1d4ed8', border: '#bfdbfe' },
  'Completado':  { bg: '#dcfce7', color: '#16a34a', border: '#86efac' },
  'Vencido':     { bg: '#fee2e2', color: '#dc2626', border: '#fca5a5' },
};

const ESTADOS = ['No iniciado', 'En progreso', 'Completado', 'Vencido'];

const VACIO = {
  codigo: '', objetivo: '', indicador: '', linea_base: '', meta: '', unidad: '',
  valor_actual: '', responsable: '', fecha_inicio: '', fecha_compromiso: '',
  recursos: '', acciones: '', estado: 'En progreso',
};

function generarCodigo() {
  return `OBJ-SST-${new Date().getFullYear()}-0${Math.floor(Math.random() * 9) + 1}`;
}

function BarraProgreso({ obj }) {
  if (obj.linea_base === null || obj.linea_base === undefined || !obj.meta) return null;
  const va = obj.valor_actual ?? obj.linea_base;
  const rango = Math.abs(obj.meta - obj.linea_base);
  if (rango === 0) return null;
  const avance = Math.abs(va - obj.linea_base);
  const pct = Math.min(Math.round((avance / rango) * 100), 100);
  const cumple = obj.meta > obj.linea_base ? va >= obj.meta : va <= obj.meta;
  const col = cumple ? '#16a34a' : pct >= 60 ? '#ca8a04' : '#dc2626';
  return (
    <div style={{ marginTop: 10 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 11, color: '#64748b' }}>
        <span>Línea base: <strong>{obj.linea_base} {obj.unidad}</strong></span>
        <span>Actual: <strong style={{ color: col }}>{va} {obj.unidad}</strong></span>
        <span>Meta: <strong>{obj.meta} {obj.unidad}</strong></span>
      </div>
      <div style={{ height: 8, backgroundColor: '#f1f5f9', borderRadius: 99 }}>
        <div style={{ height: '100%', width: `${pct}%`, backgroundColor: col, borderRadius: 99, transition: 'width 0.4s' }} />
      </div>
      <p style={{ margin: '4px 0 0', fontSize: 10, color: col, fontWeight: 700, textAlign: 'right' }}>{pct}% de avance</p>
    </div>
  );
}

export default function ObjetivosSSTSGI() {
  const [lista, setLista] = useState([]);
  const [modal, setModal] = useState(false);
  const [detalle, setDetalle] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [editId, setEditId] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [filtroEstado, setFiltroEstado] = useState('todos');

  useEffect(() => { cargar(); }, []);
  function cargar() { fetch('/api/sgi/objetivos-sst').then(r => r.json()).then(setLista); }

  function abrirNuevo() {
    setForm({ ...VACIO, codigo: generarCodigo(), fecha_inicio: new Date().toISOString().slice(0, 10) });
    setEditId(null); setModal(true);
  }
  function abrirEditar(o) {
    setForm({
      codigo: o.codigo, objetivo: o.objetivo, indicador: o.indicador || '', linea_base: o.linea_base ?? '',
      meta: o.meta, unidad: o.unidad, valor_actual: o.valor_actual ?? '', responsable: o.responsable || '',
      fecha_inicio: o.fecha_inicio || '', fecha_compromiso: o.fecha_compromiso || '',
      recursos: o.recursos || '', acciones: o.acciones || '', estado: o.estado,
    });
    setEditId(o.id); setDetalle(null); setModal(true);
  }
  async function guardar(e) {
    e.preventDefault(); setGuardando(true);
    const payload = {
      ...form,
      linea_base: form.linea_base !== '' ? parseFloat(form.linea_base) : null,
      meta: parseFloat(form.meta),
      valor_actual: form.valor_actual !== '' ? parseFloat(form.valor_actual) : null,
    };
    await fetch(editId ? `/api/sgi/objetivos-sst/${editId}` : '/api/sgi/objetivos-sst', {
      method: editId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
    });
    setGuardando(false); setModal(false); cargar();
  }
  async function eliminar(id) {
    if (!confirm('¿Eliminar este objetivo?')) return;
    await fetch(`/api/sgi/objetivos-sst/${id}`, { method: 'DELETE' }); cargar();
  }

  const filtrada = filtroEstado === 'todos' ? lista : lista.filter(o => o.estado === filtroEstado);
  const porEstado = (est) => lista.filter(o => o.estado === est).length;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>Objetivos SST — Cláusula 6.2</h3>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748b' }}>ISO 45001:2018 · {lista.length} objetivos definidos · Mall Calama</p>
        </div>
        <button onClick={abrirNuevo} style={btnPrimario}>+ Nuevo objetivo</button>
      </div>

      {/* Stats por estado */}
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

      {/* Cards de objetivos */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {filtrada.map(o => {
          const cfg = ESTADO_CFG[o.estado] || ESTADO_CFG['En progreso'];
          return (
            <div key={o.id} style={{ backgroundColor: '#fff', border: `1.5px solid ${cfg.border}`, borderRadius: 12, padding: '18px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: '#92400e', backgroundColor: '#fffbeb', padding: '2px 8px', borderRadius: 99 }}>{o.codigo}</span>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 99, backgroundColor: cfg.bg, color: cfg.color, border: `1px solid ${cfg.border}` }}>{o.estado}</span>
                  </div>
                  <h4 style={{ margin: '0 0 4px', fontSize: 14, fontWeight: 800, color: '#1e293b', lineHeight: 1.4 }}>{o.objetivo}</h4>
                  {o.indicador && <p style={{ margin: '0 0 2px', fontSize: 12, color: '#64748b' }}>📊 {o.indicador}</p>}
                  <div style={{ display: 'flex', gap: 14, marginTop: 4, flexWrap: 'wrap' }}>
                    {o.responsable && <span style={{ fontSize: 11, color: '#94a3b8' }}>👤 {o.responsable}</span>}
                    {o.fecha_compromiso && <span style={{ fontSize: 11, color: '#94a3b8' }}>📅 Compromiso: {o.fecha_compromiso}</span>}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                  <button onClick={() => setDetalle(o)} style={btnIcono} title="Ver">👁</button>
                  <button onClick={() => abrirEditar(o)} style={btnIcono} title="Editar">✏️</button>
                  <button onClick={() => eliminar(o.id)} style={btnIcono} title="Eliminar">🗑️</button>
                </div>
              </div>
              <BarraProgreso obj={o} />
            </div>
          );
        })}
        {filtrada.length === 0 && (
          <div style={{ padding: 24, textAlign: 'center', color: '#94a3b8', fontSize: 13, backgroundColor: '#f8fafc', borderRadius: 12, border: '1.5px dashed #e2e8f0' }}>
            Sin objetivos SST registrados
          </div>
        )}
      </div>

      {/* Modal detalle */}
      {detalle && (
        <div style={overlay}>
          <div style={{ ...modalBox, maxWidth: 580 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <span style={{ fontSize: 10, fontWeight: 700, color: '#92400e', backgroundColor: '#fffbeb', padding: '2px 8px', borderRadius: 99 }}>{detalle.codigo}</span>
                <h3 style={{ margin: '8px 0 4px', fontSize: 15, fontWeight: 800, color: '#1e293b', lineHeight: 1.4 }}>{detalle.objetivo}</h3>
              </div>
              <button onClick={() => setDetalle(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8' }}>✕</button>
            </div>
            <BarraProgreso obj={detalle} />
            <div style={{ marginTop: 16 }}>
              {[
                { label: 'Indicador de medición', val: detalle.indicador },
                { label: 'Responsable', val: detalle.responsable },
                { label: 'Recursos necesarios', val: detalle.recursos },
                { label: 'Plan de acciones', val: detalle.acciones },
              ].filter(f => f.val).map(({ label, val }) => (
                <div key={label} style={{ marginBottom: 12 }}>
                  <p style={{ margin: 0, fontSize: 10, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.4 }}>{label}</p>
                  <p style={{ margin: '3px 0 0', fontSize: 13, color: '#1e293b', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{val}</p>
                </div>
              ))}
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
          <div style={{ ...modalBox, maxWidth: 660 }}>
            <h3 style={{ margin: '0 0 18px', fontSize: 16, fontWeight: 800, color: '#1e293b' }}>{editId ? 'Editar objetivo SST' : 'Nuevo objetivo SST'}</h3>
            <form onSubmit={guardar}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 13 }}>
                <div>
                  <label style={estiloLabel}>Código *</label>
                  <input required value={form.codigo} onChange={e => setForm(p => ({ ...p, codigo: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Estado *</label>
                  <select value={form.estado} onChange={e => setForm(p => ({ ...p, estado: e.target.value }))} style={estiloInput}>
                    {ESTADOS.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Objetivo SST *</label>
                  <textarea required rows={2} value={form.objetivo} onChange={e => setForm(p => ({ ...p, objetivo: e.target.value }))} style={{ ...estiloInput, resize: 'vertical' }} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Indicador de medición</label>
                  <input value={form.indicador} onChange={e => setForm(p => ({ ...p, indicador: e.target.value }))} style={estiloInput} placeholder="Cómo se mide el cumplimiento" />
                </div>
                <div>
                  <label style={estiloLabel}>Unidad de medida *</label>
                  <input required value={form.unidad} onChange={e => setForm(p => ({ ...p, unidad: e.target.value }))} style={estiloInput} placeholder="%, accidentes, hrs..." />
                </div>
                <div>
                  <label style={estiloLabel}>Meta *</label>
                  <input required type="number" step="any" value={form.meta} onChange={e => setForm(p => ({ ...p, meta: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Línea base</label>
                  <input type="number" step="any" value={form.linea_base} onChange={e => setForm(p => ({ ...p, linea_base: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Valor actual</label>
                  <input type="number" step="any" value={form.valor_actual} onChange={e => setForm(p => ({ ...p, valor_actual: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Responsable</label>
                  <input value={form.responsable} onChange={e => setForm(p => ({ ...p, responsable: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Fecha inicio</label>
                  <input type="date" value={form.fecha_inicio} onChange={e => setForm(p => ({ ...p, fecha_inicio: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Fecha compromiso</label>
                  <input type="date" value={form.fecha_compromiso} onChange={e => setForm(p => ({ ...p, fecha_compromiso: e.target.value }))} style={estiloInput} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Recursos necesarios</label>
                  <textarea rows={2} value={form.recursos} onChange={e => setForm(p => ({ ...p, recursos: e.target.value }))} style={{ ...estiloInput, resize: 'vertical' }} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Plan de acciones</label>
                  <textarea rows={3} value={form.acciones} onChange={e => setForm(p => ({ ...p, acciones: e.target.value }))} style={{ ...estiloInput, resize: 'vertical' }} />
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

const overlay = { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 };
const modalBox = { backgroundColor: '#fff', borderRadius: 14, padding: 28, width: '100%', maxHeight: '92vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' };
const btnPrimario = { padding: '9px 20px', borderRadius: 9, border: 'none', backgroundColor: '#7c2d12', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' };
const btnSecundario = { padding: '9px 20px', borderRadius: 9, border: '1.5px solid #e2e8f0', backgroundColor: '#fff', color: '#475569', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
const btnIcono = { background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, padding: '0 2px' };
const estiloLabel = { display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 5 };
const estiloInput = { width: '100%', borderRadius: 8, border: '1.5px solid #e2e8f0', padding: '8px 12px', fontSize: 13, outline: 'none', fontFamily: 'inherit', color: '#1e293b', boxSizing: 'border-box' };
