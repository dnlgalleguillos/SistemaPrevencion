import { useEffect, useState } from 'react';

const ESTADO_CONFIG = {
  'Cumple':       { bg: '#dcfce7', color: '#166534', dot: '#22c55e' },
  'Parcial':      { bg: '#fef9c3', color: '#854d0e', dot: '#eab308' },
  'No Cumple':    { bg: '#fee2e2', color: '#991b1b', dot: '#ef4444' },
  'En revisión':  { bg: '#e0e7ff', color: '#3730a3', dot: '#6366f1' },
};

const NORMA_CONFIG = {
  '45001': { bg: '#fffbeb', color: '#92400e', border: '#fde68a', label: 'ISO 45001' },
  '14001': { bg: '#f0fdf4', color: '#166534', border: '#bbf7d0', label: 'ISO 14001' },
  '9001':  { bg: '#eff6ff', color: '#1e40af', border: '#bfdbfe', label: 'ISO 9001' },
};

const TIPOS = ['Todos', 'Ley', 'Decreto Supremo', 'Resolución Exenta', 'Protocolo MINSAL', 'Norma Técnica', 'Ordenanza', 'Código'];
const ESTADOS = ['Todos', 'Cumple', 'Parcial', 'No Cumple', 'En revisión'];
const NORMAS = ['Todas', '45001', '14001', '9001'];

const VACIO = {
  codigo: '', nombre: '', tipo: 'Decreto Supremo', organismo: '',
  descripcion: '', requisito_aplicable: '', norma_sgi: '45001', area: 'SST',
  estado: 'En revisión', responsable: '', evidencia: '',
  frecuencia_revision: 'Anual', fecha_verificacion: '', proxima_verificacion: '', observaciones: '',
};

export default function MatrizLegal() {
  const [lista, setLista] = useState([]);
  const [modal, setModal] = useState(false);
  const [detalle, setDetalle] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [editId, setEditId] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [filtroNorma, setFiltroNorma] = useState('Todas');
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [filtroTipo, setFiltroTipo] = useState('Todos');

  useEffect(() => { cargar(); }, []);

  function cargar() {
    fetch('/api/sgi/requisitos-legales').then(r => r.json()).then(setLista);
  }

  const filtrados = lista.filter(r => {
    const q = busqueda.toLowerCase();
    const matchTexto = !q || r.codigo?.toLowerCase().includes(q) || r.nombre?.toLowerCase().includes(q) || r.organismo?.toLowerCase().includes(q);
    const matchNorma = filtroNorma === 'Todas' || r.norma_sgi === filtroNorma;
    const matchEstado = filtroEstado === 'Todos' || r.estado === filtroEstado;
    const matchTipo = filtroTipo === 'Todos' || r.tipo === filtroTipo;
    return matchTexto && matchNorma && matchEstado && matchTipo;
  });

  const conteo = (estado) => lista.filter(r => r.estado === estado).length;
  const pctCumplimiento = lista.length > 0
    ? Math.round(((conteo('Cumple') + conteo('Parcial') * 0.5) / lista.length) * 100)
    : 0;

  function abrirNuevo() {
    setForm(VACIO);
    setEditId(null);
    setDetalle(null);
    setModal(true);
  }

  function abrirEditar(req) {
    setForm({
      codigo: req.codigo, nombre: req.nombre, tipo: req.tipo, organismo: req.organismo,
      descripcion: req.descripcion || '', requisito_aplicable: req.requisito_aplicable || '',
      norma_sgi: req.norma_sgi, area: req.area, estado: req.estado,
      responsable: req.responsable || '', evidencia: req.evidencia || '',
      frecuencia_revision: req.frecuencia_revision || 'Anual',
      fecha_verificacion: req.fecha_verificacion || '',
      proxima_verificacion: req.proxima_verificacion || '',
      observaciones: req.observaciones || '',
    });
    setEditId(req.id);
    setDetalle(null);
    setModal(true);
  }

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    const url = editId ? `/api/sgi/requisitos-legales/${editId}` : '/api/sgi/requisitos-legales';
    await fetch(url, {
      method: editId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setGuardando(false);
    setModal(false);
    cargar();
  }

  async function eliminar(id) {
    if (!confirm('¿Eliminar este requisito legal?')) return;
    await fetch(`/api/sgi/requisitos-legales/${id}`, { method: 'DELETE' });
    cargar();
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>
            Matriz de Requisitos Legales — Cláusula 6.1
          </h3>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748b' }}>
            Normativa aplicable al Mall Calama · ISO 9001 · ISO 14001 · ISO 45001
          </p>
        </div>
        <button onClick={abrirNuevo} style={{
          padding: '8px 18px', borderRadius: 9, border: 'none',
          backgroundColor: '#1e3a8a', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer',
          boxShadow: '0 2px 8px rgba(30,58,138,0.25)',
        }}>
          + Nuevo requisito
        </button>
      </div>

      {/* Tarjetas resumen */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 10, marginBottom: 20 }}>
        {[
          { label: 'Total requisitos', valor: lista.length, color: '#1e3a8a', bg: '#eff6ff' },
          { label: 'Cumple', valor: conteo('Cumple'), color: '#166534', bg: '#dcfce7' },
          { label: 'Parcial', valor: conteo('Parcial'), color: '#854d0e', bg: '#fef9c3' },
          { label: 'No Cumple', valor: conteo('No Cumple'), color: '#991b1b', bg: '#fee2e2' },
          { label: 'En revisión', valor: conteo('En revisión'), color: '#3730a3', bg: '#e0e7ff' },
          { label: '% Cumplimiento', valor: `${pctCumplimiento}%`, color: pctCumplimiento >= 70 ? '#166534' : '#854d0e', bg: '#f8fafc' },
        ].map(m => (
          <div key={m.label} style={{ backgroundColor: m.bg, borderRadius: 10, padding: '12px 14px', textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: 22, fontWeight: 800, color: m.color }}>{m.valor}</p>
            <p style={{ margin: '2px 0 0', fontSize: 11, color: '#64748b' }}>{m.label}</p>
          </div>
        ))}
      </div>

      {/* Barra de progreso general */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b', marginBottom: 4 }}>
          <span>Nivel de cumplimiento legal SGI</span>
          <span style={{ fontWeight: 700 }}>{pctCumplimiento}%</span>
        </div>
        <div style={{ height: 8, backgroundColor: '#e2e8f0', borderRadius: 99, overflow: 'hidden' }}>
          <div style={{ display: 'flex', height: '100%' }}>
            <div style={{ width: `${(conteo('Cumple') / lista.length) * 100}%`, backgroundColor: '#22c55e', transition: 'width 0.5s' }} />
            <div style={{ width: `${(conteo('Parcial') / lista.length) * 100}%`, backgroundColor: '#eab308', transition: 'width 0.5s' }} />
            <div style={{ width: `${(conteo('No Cumple') / lista.length) * 100}%`, backgroundColor: '#ef4444', transition: 'width 0.5s' }} />
            <div style={{ width: `${(conteo('En revisión') / lista.length) * 100}%`, backgroundColor: '#6366f1', transition: 'width 0.5s' }} />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 14, marginTop: 6, flexWrap: 'wrap' }}>
          {Object.entries(ESTADO_CONFIG).map(([e, c]) => (
            <span key={e} style={{ fontSize: 10, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: c.dot, display: 'inline-block' }} />
              {e}
            </span>
          ))}
        </div>
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <input
          value={busqueda}
          onChange={e => setBusqueda(e.target.value)}
          placeholder="Buscar código, nombre, organismo..."
          style={{
            flex: 1, minWidth: 200, padding: '8px 12px', borderRadius: 8,
            border: '1.5px solid #e2e8f0', fontSize: 13, outline: 'none',
          }}
        />
        <select value={filtroNorma} onChange={e => setFiltroNorma(e.target.value)} style={estiloSelect}>
          {NORMAS.map(n => <option key={n} value={n}>{n === 'Todas' ? 'Todas las normas' : `ISO ${n}`}</option>)}
        </select>
        <select value={filtroEstado} onChange={e => setFiltroEstado(e.target.value)} style={estiloSelect}>
          {ESTADOS.map(e => <option key={e}>{e === 'Todos' ? 'Todos los estados' : e}</option>)}
        </select>
        <select value={filtroTipo} onChange={e => setFiltroTipo(e.target.value)} style={estiloSelect}>
          {TIPOS.map(t => <option key={t}>{t === 'Todos' ? 'Todos los tipos' : t}</option>)}
        </select>
        {(busqueda || filtroNorma !== 'Todas' || filtroEstado !== 'Todos' || filtroTipo !== 'Todos') && (
          <button onClick={() => { setBusqueda(''); setFiltroNorma('Todas'); setFiltroEstado('Todos'); setFiltroTipo('Todos'); }}
            style={{ padding: '8px 12px', borderRadius: 8, border: '1.5px solid #e2e8f0', backgroundColor: '#fff', color: '#64748b', fontSize: 12, cursor: 'pointer' }}>
            ✕ Limpiar
          </button>
        )}
      </div>

      <p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 10 }}>
        Mostrando {filtrados.length} de {lista.length} requisitos
      </p>

      {/* Tabla */}
      <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid #e2e8f0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc' }}>
              {['Código', 'Nombre / Organismo', 'Tipo', 'Norma', 'Área', 'Estado', 'Próx. verificación', ''].map(h => (
                <th key={h} style={{
                  padding: '10px 12px', textAlign: 'left', fontWeight: 700,
                  color: '#475569', borderBottom: '1px solid #e2e8f0', whiteSpace: 'nowrap',
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtrados.length === 0 && (
              <tr>
                <td colSpan={8} style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>
                  No se encontraron requisitos con los filtros seleccionados
                </td>
              </tr>
            )}
            {filtrados.map((r, i) => {
              const ec = ESTADO_CONFIG[r.estado] || ESTADO_CONFIG['En revisión'];
              const nc = NORMA_CONFIG[r.norma_sgi] || NORMA_CONFIG['45001'];
              const vencido = r.proxima_verificacion && r.proxima_verificacion < new Date().toISOString().split('T')[0];
              return (
                <tr key={r.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: '#1e3a8a', whiteSpace: 'nowrap' }}>
                    {r.codigo}
                  </td>
                  <td style={{ padding: '10px 12px', maxWidth: 260 }}>
                    <p style={{ margin: 0, fontWeight: 600, color: '#1e293b', lineHeight: 1.3 }}>{r.nombre}</p>
                    <p style={{ margin: '2px 0 0', fontSize: 11, color: '#94a3b8' }}>{r.organismo}</p>
                  </td>
                  <td style={{ padding: '10px 12px', whiteSpace: 'nowrap', color: '#475569' }}>
                    {r.tipo}
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{
                      padding: '3px 8px', borderRadius: 99, fontSize: 10, fontWeight: 700,
                      backgroundColor: nc.bg, color: nc.color, border: `1px solid ${nc.border}`,
                    }}>
                      {nc.label}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', color: '#475569', whiteSpace: 'nowrap' }}>
                    {r.area}
                  </td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{
                      padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700,
                      backgroundColor: ec.bg, color: ec.color,
                      display: 'flex', alignItems: 'center', gap: 5, width: 'fit-content',
                    }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: ec.dot, flexShrink: 0 }} />
                      {r.estado}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                    {r.proxima_verificacion ? (
                      <span style={{ color: vencido ? '#dc2626' : '#475569', fontWeight: vencido ? 700 : 400 }}>
                        {vencido ? '⚠ ' : ''}{r.proxima_verificacion}
                      </span>
                    ) : (
                      <span style={{ color: '#cbd5e1' }}>—</span>
                    )}
                  </td>
                  <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                    <button
                      onClick={() => setDetalle(r)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, marginRight: 4 }}
                      title="Ver detalle"
                    >👁</button>
                    <button
                      onClick={() => abrirEditar(r)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, marginRight: 4 }}
                      title="Editar"
                    >✏️</button>
                    <button
                      onClick={() => eliminar(r.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14 }}
                      title="Eliminar"
                    >🗑️</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal detalle */}
      {detalle && (
        <div style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16,
        }}>
          <div style={{
            backgroundColor: '#fff', borderRadius: 14, padding: 28,
            width: '100%', maxWidth: 640, maxHeight: '90vh', overflowY: 'auto',
            boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
              <div>
                <p style={{ margin: 0, fontSize: 11, color: '#64748b', fontWeight: 700 }}>{detalle.codigo}</p>
                <h3 style={{ margin: '4px 0 0', fontSize: 16, fontWeight: 800, color: '#1e293b' }}>{detalle.nombre}</h3>
              </div>
              <button onClick={() => setDetalle(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8' }}>✕</button>
            </div>

            <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
              <BadgeEstado estado={detalle.estado} />
              <BadgeNorma norma={detalle.norma_sgi} />
              <span style={{ padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 600, backgroundColor: '#f1f5f9', color: '#475569' }}>
                {detalle.tipo}
              </span>
              <span style={{ padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 600, backgroundColor: '#f1f5f9', color: '#475569' }}>
                {detalle.area}
              </span>
            </div>

            {[
              { label: 'Organismo fiscalizador', val: detalle.organismo },
              { label: 'Descripción', val: detalle.descripcion },
              { label: 'Requisito aplicable', val: detalle.requisito_aplicable },
              { label: 'Evidencia de cumplimiento', val: detalle.evidencia },
              { label: 'Responsable', val: detalle.responsable },
              { label: 'Frecuencia de revisión', val: detalle.frecuencia_revision },
              { label: 'Última verificación', val: detalle.fecha_verificacion },
              { label: 'Próxima verificación', val: detalle.proxima_verificacion },
              { label: 'Observaciones', val: detalle.observaciones },
            ].filter(f => f.val).map(({ label, val }) => (
              <div key={label} style={{ marginBottom: 12 }}>
                <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.4 }}>{label}</p>
                <p style={{ margin: '3px 0 0', fontSize: 13, color: '#1e293b', lineHeight: 1.5 }}>{val}</p>
              </div>
            ))}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
              <button onClick={() => { abrirEditar(detalle); setDetalle(null); }} style={{
                padding: '9px 20px', borderRadius: 9, border: 'none',
                backgroundColor: '#1e3a8a', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer',
              }}>
                Editar
              </button>
              <button onClick={() => setDetalle(null)} style={{
                padding: '9px 20px', borderRadius: 9, border: '1.5px solid #e2e8f0',
                backgroundColor: '#fff', color: '#475569', fontSize: 13, fontWeight: 600, cursor: 'pointer',
              }}>
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal formulario */}
      {modal && (
        <div style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16,
        }}>
          <div style={{
            backgroundColor: '#fff', borderRadius: 14, padding: 28,
            width: '100%', maxWidth: 680, maxHeight: '92vh', overflowY: 'auto',
            boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
          }}>
            <h3 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 800, color: '#1e293b' }}>
              {editId ? 'Editar requisito legal' : 'Nuevo requisito legal'}
            </h3>
            <form onSubmit={guardar}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={estiloLabel}>Código *</label>
                  <input required value={form.codigo} onChange={e => setForm(p => ({ ...p, codigo: e.target.value }))}
                    style={estiloInput} placeholder="Ej: DS-594, LEY-16744" />
                </div>
                <div>
                  <label style={estiloLabel}>Tipo *</label>
                  <select value={form.tipo} onChange={e => setForm(p => ({ ...p, tipo: e.target.value }))} style={estiloInput}>
                    {TIPOS.slice(1).map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Nombre *</label>
                  <input required value={form.nombre} onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))}
                    style={estiloInput} placeholder="Nombre completo del instrumento legal" />
                </div>
                <div>
                  <label style={estiloLabel}>Organismo fiscalizador *</label>
                  <input required value={form.organismo} onChange={e => setForm(p => ({ ...p, organismo: e.target.value }))}
                    style={estiloInput} placeholder="Ej: DT, SMA, MINSAL" />
                </div>
                <div>
                  <label style={estiloLabel}>Área de aplicación</label>
                  <input value={form.area} onChange={e => setForm(p => ({ ...p, area: e.target.value }))}
                    style={estiloInput} placeholder="SST / Ambiental / Calidad..." />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Descripción</label>
                  <textarea rows={2} value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))}
                    style={{ ...estiloInput, resize: 'vertical' }} placeholder="¿Qué regula este instrumento legal?" />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Requisito aplicable (artículos o cláusulas)</label>
                  <textarea rows={2} value={form.requisito_aplicable} onChange={e => setForm(p => ({ ...p, requisito_aplicable: e.target.value }))}
                    style={{ ...estiloInput, resize: 'vertical' }} placeholder="Art. 184: ... / Cláusula X: ..." />
                </div>
                <div>
                  <label style={estiloLabel}>Norma SGI</label>
                  <select value={form.norma_sgi} onChange={e => setForm(p => ({ ...p, norma_sgi: e.target.value }))} style={estiloInput}>
                    <option value="45001">ISO 45001 — SST</option>
                    <option value="14001">ISO 14001 — Ambiental</option>
                    <option value="9001">ISO 9001 — Calidad</option>
                  </select>
                </div>
                <div>
                  <label style={estiloLabel}>Estado de cumplimiento</label>
                  <select value={form.estado} onChange={e => setForm(p => ({ ...p, estado: e.target.value }))} style={estiloInput}>
                    {ESTADOS.slice(1).map(e => <option key={e}>{e}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Evidencia de cumplimiento</label>
                  <textarea rows={2} value={form.evidencia} onChange={e => setForm(p => ({ ...p, evidencia: e.target.value }))}
                    style={{ ...estiloInput, resize: 'vertical' }} placeholder="¿Cómo se demuestra el cumplimiento?" />
                </div>
                <div>
                  <label style={estiloLabel}>Responsable</label>
                  <input value={form.responsable} onChange={e => setForm(p => ({ ...p, responsable: e.target.value }))}
                    style={estiloInput} placeholder="Nombre del responsable" />
                </div>
                <div>
                  <label style={estiloLabel}>Frecuencia de revisión</label>
                  <select value={form.frecuencia_revision} onChange={e => setForm(p => ({ ...p, frecuencia_revision: e.target.value }))} style={estiloInput}>
                    {['Continua', 'Mensual', 'Trimestral', 'Semestral', 'Anual'].map(f => <option key={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label style={estiloLabel}>Última verificación</label>
                  <input type="date" value={form.fecha_verificacion} onChange={e => setForm(p => ({ ...p, fecha_verificacion: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Próxima verificación</label>
                  <input type="date" value={form.proxima_verificacion} onChange={e => setForm(p => ({ ...p, proxima_verificacion: e.target.value }))} style={estiloInput} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Observaciones</label>
                  <textarea rows={2} value={form.observaciones} onChange={e => setForm(p => ({ ...p, observaciones: e.target.value }))}
                    style={{ ...estiloInput, resize: 'vertical' }} placeholder="Notas adicionales..." />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 20 }}>
                <button type="button" onClick={() => setModal(false)} style={{
                  padding: '9px 20px', borderRadius: 9, border: '1.5px solid #e2e8f0',
                  backgroundColor: '#fff', color: '#475569', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                }}>
                  Cancelar
                </button>
                <button type="submit" disabled={guardando} style={{
                  padding: '9px 20px', borderRadius: 9, border: 'none',
                  backgroundColor: '#1e3a8a', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer',
                }}>
                  {guardando ? 'Guardando...' : editId ? 'Actualizar' : 'Registrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function BadgeEstado({ estado }) {
  const c = ESTADO_CONFIG[estado] || ESTADO_CONFIG['En revisión'];
  return (
    <span style={{
      padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700,
      backgroundColor: c.bg, color: c.color,
      display: 'inline-flex', alignItems: 'center', gap: 5,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: c.dot }} />
      {estado}
    </span>
  );
}

function BadgeNorma({ norma }) {
  const c = NORMA_CONFIG[norma] || NORMA_CONFIG['45001'];
  return (
    <span style={{
      padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700,
      backgroundColor: c.bg, color: c.color, border: `1px solid ${c.border}`,
    }}>
      {c.label}
    </span>
  );
}

const estiloLabel = { display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 5 };
const estiloInput = {
  width: '100%', borderRadius: 8, border: '1.5px solid #e2e8f0',
  padding: '8px 12px', fontSize: 13, outline: 'none', fontFamily: 'inherit',
  color: '#1e293b', boxSizing: 'border-box',
};
const estiloSelect = {
  padding: '8px 12px', borderRadius: 8, border: '1.5px solid #e2e8f0',
  fontSize: 12, outline: 'none', color: '#475569', backgroundColor: '#fff', cursor: 'pointer',
};
