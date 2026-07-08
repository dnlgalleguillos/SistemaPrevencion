import { useEffect, useState } from 'react';

const CUADRANTES = [
  { tipo: 'F', label: 'Fortalezas', icono: '💪', color: '#166534', bg: '#f0fdf4', border: '#bbf7d0', badgeBg: '#dcfce7', badgeColor: '#166534' },
  { tipo: 'O', label: 'Oportunidades', icono: '🚀', color: '#1e40af', bg: '#eff6ff', border: '#bfdbfe', badgeBg: '#dbeafe', badgeColor: '#1e40af' },
  { tipo: 'D', label: 'Debilidades', icono: '⚠️', color: '#dc2626', bg: '#fef2f2', border: '#fecaca', badgeBg: '#fee2e2', badgeColor: '#dc2626' },
  { tipo: 'A', label: 'Amenazas', icono: '🌪️', color: '#d97706', bg: '#fffbeb', border: '#fde68a', badgeBg: '#fef3c7', badgeColor: '#d97706' },
];

const COLOR_PRIORIDAD = {
  Alta: { bg: '#fee2e2', color: '#dc2626' },
  Media: { bg: '#fef9c3', color: '#ca8a04' },
  Baja: { bg: '#dcfce7', color: '#16a34a' },
};

const VACIO = { tipo: 'F', descripcion: '', norma_relacionada: 'Todas', prioridad: 'Media' };

export default function AnalisisFODA() {
  const [items, setItems] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(VACIO);
  const [editId, setEditId] = useState(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { cargar(); }, []);

  function cargar() {
    fetch('/api/sgi/foda').then(r => r.json()).then(setItems);
  }

  function abrirNuevo(tipo) {
    setForm({ ...VACIO, tipo: tipo || 'F' });
    setEditId(null);
    setModal(true);
  }

  function abrirEditar(item) {
    setForm({ tipo: item.tipo, descripcion: item.descripcion, norma_relacionada: item.norma_relacionada, prioridad: item.prioridad });
    setEditId(item.id);
    setModal(true);
  }

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    const url = editId ? `/api/sgi/foda/${editId}` : '/api/sgi/foda';
    const method = editId ? 'PUT' : 'POST';
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setGuardando(false);
    setModal(false);
    cargar();
  }

  async function eliminar(id) {
    if (!confirm('¿Eliminar este ítem del FODA?')) return;
    await fetch(`/api/sgi/foda/${id}`, { method: 'DELETE' });
    cargar();
  }

  const porTipo = (tipo) => items.filter(i => i.tipo === tipo);

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>
          Análisis FODA — Contexto SGI
        </h3>
        <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748b' }}>
          Fortalezas · Oportunidades · Debilidades · Amenazas · Mall Calama
        </p>
      </div>

      {/* Grid FODA 2×2 */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        {CUADRANTES.map((c) => {
          const lista = porTipo(c.tipo);
          return (
            <div key={c.tipo} style={{
              backgroundColor: c.bg, border: `1.5px solid ${c.border}`,
              borderRadius: 14, padding: 18, display: 'flex', flexDirection: 'column', gap: 10,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 20 }}>{c.icono}</span>
                  <div>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 800, color: c.color }}>{c.label}</p>
                    <p style={{ margin: 0, fontSize: 11, color: '#94a3b8' }}>{lista.length} ítem{lista.length !== 1 ? 's' : ''}</p>
                  </div>
                </div>
                <button
                  onClick={() => abrirNuevo(c.tipo)}
                  style={{
                    padding: '5px 12px', borderRadius: 8, border: 'none',
                    backgroundColor: c.color, color: '#fff',
                    fontSize: 12, fontWeight: 700, cursor: 'pointer',
                  }}
                >
                  + Agregar
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {lista.length === 0 && (
                  <p style={{ margin: 0, fontSize: 12, color: '#94a3b8', fontStyle: 'italic', textAlign: 'center', padding: '12px 0' }}>
                    Sin ítems registrados
                  </p>
                )}
                {lista.map((item) => (
                  <div key={item.id} style={{
                    backgroundColor: '#fff', borderRadius: 8,
                    padding: '10px 12px', border: `1px solid ${c.border}`,
                    position: 'relative',
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                      <p style={{ margin: 0, fontSize: 12, color: '#1e293b', lineHeight: 1.5, flex: 1 }}>
                        {item.descripcion}
                      </p>
                      <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                        <button onClick={() => abrirEditar(item)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, padding: 2 }}>✏️</button>
                        <button onClick={() => eliminar(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, padding: 2 }}>🗑️</button>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                      <span style={{
                        padding: '2px 7px', borderRadius: 99, fontSize: 10, fontWeight: 700,
                        ...COLOR_PRIORIDAD[item.prioridad],
                      }}>
                        {item.prioridad}
                      </span>
                      <span style={{
                        padding: '2px 7px', borderRadius: 99, fontSize: 10, fontWeight: 700,
                        backgroundColor: '#e0e7ff', color: '#3730a3',
                      }}>
                        {item.norma_relacionada}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Resumen tabla */}
      <div style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: '14px 18px' }}>
        <p style={{ margin: '0 0 10px', fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5 }}>
          Distribución por norma
        </p>
        <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
          {['9001', '14001', '45001', 'Todas'].map(n => {
            const total = items.filter(i => i.norma_relacionada === n).length;
            if (total === 0) return null;
            return (
              <div key={n} style={{ textAlign: 'center' }}>
                <p style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#1e3a8a' }}>{total}</p>
                <p style={{ margin: 0, fontSize: 11, color: '#64748b' }}>ISO {n}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal */}
      {modal && (
        <div style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16,
        }}>
          <div style={{
            backgroundColor: '#fff', borderRadius: 14, padding: 28,
            width: '100%', maxWidth: 500,
            boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
          }}>
            <h3 style={{ margin: '0 0 18px', fontSize: 16, fontWeight: 800, color: '#1e293b' }}>
              {editId ? 'Editar ítem FODA' : 'Nuevo ítem FODA'}
            </h3>
            <form onSubmit={guardar} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={estiloLabel}>Cuadrante *</label>
                  <select value={form.tipo} onChange={e => setForm(p => ({ ...p, tipo: e.target.value }))} style={estiloInput}>
                    {CUADRANTES.map(c => <option key={c.tipo} value={c.tipo}>{c.icono} {c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label style={estiloLabel}>Prioridad</label>
                  <select value={form.prioridad} onChange={e => setForm(p => ({ ...p, prioridad: e.target.value }))} style={estiloInput}>
                    <option>Alta</option><option>Media</option><option>Baja</option>
                  </select>
                </div>
                <div>
                  <label style={estiloLabel}>Norma relacionada</label>
                  <select value={form.norma_relacionada} onChange={e => setForm(p => ({ ...p, norma_relacionada: e.target.value }))} style={estiloInput}>
                    <option value="Todas">Todas</option>
                    <option value="9001">ISO 9001</option>
                    <option value="14001">ISO 14001</option>
                    <option value="45001">ISO 45001</option>
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Descripción *</label>
                  <textarea
                    required
                    value={form.descripcion}
                    onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))}
                    rows={4}
                    style={{ ...estiloInput, resize: 'vertical' }}
                    placeholder="Describe el ítem FODA..."
                  />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 4 }}>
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

const estiloLabel = { display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 5 };
const estiloInput = {
  width: '100%', borderRadius: 8, border: '1.5px solid #e2e8f0',
  padding: '8px 12px', fontSize: 13, outline: 'none', fontFamily: 'inherit',
  color: '#1e293b', boxSizing: 'border-box',
};
