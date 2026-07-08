import { useEffect, useState } from 'react';

const NORMAS_OPTS = ['9001', '14001', '45001'];

const COLOR_NIVEL = {
  Alto: { bg: '#fee2e2', color: '#dc2626' },
  Medio: { bg: '#fef9c3', color: '#ca8a04' },
  Bajo: { bg: '#dcfce7', color: '#16a34a' },
};

const VACIO = {
  nombre: '', tipo: 'Externo', descripcion: '', necesidades: '',
  expectativas: '', nivel_interes: 'Medio', nivel_influencia: 'Medio',
  normas_aplicables: '9001,14001,45001', requisitos: '',
};

export default function PartesInteresadas() {
  const [lista, setLista] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(VACIO);
  const [editId, setEditId] = useState(null);
  const [filtroTipo, setFiltroTipo] = useState('Todos');
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { cargar(); }, []);

  function cargar() {
    fetch('/api/sgi/partes-interesadas')
      .then(r => r.json())
      .then(setLista);
  }

  function abrirNuevo() {
    setForm(VACIO);
    setEditId(null);
    setModal(true);
  }

  function abrirEditar(pi) {
    setForm({
      nombre: pi.nombre, tipo: pi.tipo, descripcion: pi.descripcion || '',
      necesidades: pi.necesidades || '', expectativas: pi.expectativas || '',
      nivel_interes: pi.nivel_interes, nivel_influencia: pi.nivel_influencia,
      normas_aplicables: pi.normas_aplicables || '9001,14001,45001',
      requisitos: pi.requisitos || '',
    });
    setEditId(pi.id);
    setModal(true);
  }

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    const url = editId ? `/api/sgi/partes-interesadas/${editId}` : '/api/sgi/partes-interesadas';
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
    if (!confirm('¿Eliminar esta parte interesada?')) return;
    await fetch(`/api/sgi/partes-interesadas/${id}`, { method: 'DELETE' });
    cargar();
  }

  function toggleNorma(cod) {
    const actuales = form.normas_aplicables ? form.normas_aplicables.split(',').filter(Boolean) : [];
    const nuevas = actuales.includes(cod) ? actuales.filter(n => n !== cod) : [...actuales, cod];
    setForm(prev => ({ ...prev, normas_aplicables: nuevas.join(',') }));
  }

  const filtradas = filtroTipo === 'Todos' ? lista : lista.filter(p => p.tipo === filtroTipo);
  const normasBadge = (str) => (str || '').split(',').filter(Boolean);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>
            Partes Interesadas — Cláusula 4.2
          </h3>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748b' }}>
            Stakeholders del Mall Calama · Aplica a las 3 normas
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {['Todos', 'Interno', 'Externo'].map(t => (
            <button
              key={t}
              onClick={() => setFiltroTipo(t)}
              style={{
                padding: '6px 14px', borderRadius: 8, border: '1.5px solid',
                borderColor: filtroTipo === t ? '#1e3a8a' : '#e2e8f0',
                backgroundColor: filtroTipo === t ? '#1e3a8a' : '#fff',
                color: filtroTipo === t ? '#fff' : '#475569',
                fontSize: 12, fontWeight: 600, cursor: 'pointer',
              }}
            >
              {t}
            </button>
          ))}
          <button
            onClick={abrirNuevo}
            style={{
              padding: '8px 16px', borderRadius: 9, border: 'none',
              backgroundColor: '#1e3a8a', color: '#fff',
              fontSize: 13, fontWeight: 700, cursor: 'pointer',
            }}
          >
            + Nueva parte interesada
          </button>
        </div>
      </div>

      {/* Tabla */}
      <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid #e2e8f0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc' }}>
              {['Nombre', 'Tipo', 'Necesidades / Expectativas', 'Interés', 'Influencia', 'Normas', ''].map(h => (
                <th key={h} style={{
                  padding: '10px 14px', textAlign: 'left', fontWeight: 700,
                  color: '#475569', borderBottom: '1px solid #e2e8f0', whiteSpace: 'nowrap',
                }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtradas.length === 0 && (
              <tr>
                <td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>
                  No hay partes interesadas registradas
                </td>
              </tr>
            )}
            {filtradas.map((pi, i) => (
              <tr key={pi.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                <td style={{ padding: '10px 14px', fontWeight: 600, color: '#1e293b' }}>
                  <p style={{ margin: 0 }}>{pi.nombre}</p>
                  {pi.descripcion && (
                    <p style={{ margin: '2px 0 0', fontSize: 11, color: '#94a3b8', fontWeight: 400 }}>
                      {pi.descripcion}
                    </p>
                  )}
                </td>
                <td style={{ padding: '10px 14px' }}>
                  <span style={{
                    padding: '3px 8px', borderRadius: 99, fontSize: 11, fontWeight: 700,
                    backgroundColor: pi.tipo === 'Interno' ? '#eff6ff' : '#f0fdf4',
                    color: pi.tipo === 'Interno' ? '#1e3a8a' : '#166534',
                  }}>
                    {pi.tipo}
                  </span>
                </td>
                <td style={{ padding: '10px 14px', maxWidth: 220 }}>
                  {pi.necesidades && <p style={{ margin: 0, color: '#475569' }}>{pi.necesidades}</p>}
                  {pi.expectativas && (
                    <p style={{ margin: '3px 0 0', fontSize: 11, color: '#64748b', fontStyle: 'italic' }}>
                      Expectativa: {pi.expectativas}
                    </p>
                  )}
                </td>
                <td style={{ padding: '10px 14px' }}>
                  <span style={{
                    padding: '3px 9px', borderRadius: 99, fontSize: 11, fontWeight: 700,
                    ...COLOR_NIVEL[pi.nivel_interes],
                  }}>
                    {pi.nivel_interes}
                  </span>
                </td>
                <td style={{ padding: '10px 14px' }}>
                  <span style={{
                    padding: '3px 9px', borderRadius: 99, fontSize: 11, fontWeight: 700,
                    ...COLOR_NIVEL[pi.nivel_influencia],
                  }}>
                    {pi.nivel_influencia}
                  </span>
                </td>
                <td style={{ padding: '10px 14px' }}>
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {normasBadge(pi.normas_aplicables).map(n => (
                      <span key={n} style={{
                        padding: '2px 7px', borderRadius: 99, fontSize: 10, fontWeight: 700,
                        backgroundColor: '#e0e7ff', color: '#3730a3',
                      }}>
                        {n}
                      </span>
                    ))}
                  </div>
                </td>
                <td style={{ padding: '10px 14px', whiteSpace: 'nowrap' }}>
                  <button onClick={() => abrirEditar(pi)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, marginRight: 6 }} title="Editar">✏️</button>
                  <button onClick={() => eliminar(pi.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 15 }} title="Eliminar">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modal && (
        <div style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16,
        }}>
          <div style={{
            backgroundColor: '#fff', borderRadius: 14, padding: 28,
            width: '100%', maxWidth: 600, maxHeight: '90vh', overflowY: 'auto',
            boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
          }}>
            <h3 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 800, color: '#1e293b' }}>
              {editId ? 'Editar parte interesada' : 'Nueva parte interesada'}
            </h3>

            <form onSubmit={guardar} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Nombre *</label>
                  <input required value={form.nombre} onChange={e => setForm(p => ({ ...p, nombre: e.target.value }))}
                    style={estiloInput} placeholder="Nombre de la parte interesada" />
                </div>
                <div>
                  <label style={estiloLabel}>Tipo *</label>
                  <select value={form.tipo} onChange={e => setForm(p => ({ ...p, tipo: e.target.value }))} style={estiloInput}>
                    <option>Interno</option>
                    <option>Externo</option>
                  </select>
                </div>
                <div>
                  <label style={estiloLabel}>Descripción</label>
                  <input value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))}
                    style={estiloInput} placeholder="Breve descripción" />
                </div>
                <div>
                  <label style={estiloLabel}>Nivel de interés</label>
                  <select value={form.nivel_interes} onChange={e => setForm(p => ({ ...p, nivel_interes: e.target.value }))} style={estiloInput}>
                    <option>Alto</option><option>Medio</option><option>Bajo</option>
                  </select>
                </div>
                <div>
                  <label style={estiloLabel}>Nivel de influencia</label>
                  <select value={form.nivel_influencia} onChange={e => setForm(p => ({ ...p, nivel_influencia: e.target.value }))} style={estiloInput}>
                    <option>Alto</option><option>Medio</option><option>Bajo</option>
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Necesidades</label>
                  <textarea value={form.necesidades} onChange={e => setForm(p => ({ ...p, necesidades: e.target.value }))}
                    rows={2} style={{ ...estiloInput, resize: 'vertical' }} placeholder="¿Qué necesita esta parte interesada?" />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Expectativas</label>
                  <textarea value={form.expectativas} onChange={e => setForm(p => ({ ...p, expectativas: e.target.value }))}
                    rows={2} style={{ ...estiloInput, resize: 'vertical' }} placeholder="¿Qué espera de nuestra gestión?" />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Requisitos legales / contractuales</label>
                  <textarea value={form.requisitos} onChange={e => setForm(p => ({ ...p, requisitos: e.target.value }))}
                    rows={2} style={{ ...estiloInput, resize: 'vertical' }} placeholder="Normativas o contratos aplicables..." />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Normas aplicables</label>
                  <div style={{ display: 'flex', gap: 10 }}>
                    {NORMAS_OPTS.map(n => {
                      const selec = (form.normas_aplicables || '').split(',').includes(n);
                      return (
                        <button key={n} type="button" onClick={() => toggleNorma(n)} style={{
                          padding: '6px 14px', borderRadius: 8, border: '1.5px solid',
                          borderColor: selec ? '#1e3a8a' : '#e2e8f0',
                          backgroundColor: selec ? '#1e3a8a' : '#fff',
                          color: selec ? '#fff' : '#475569',
                          fontSize: 12, fontWeight: 700, cursor: 'pointer',
                        }}>
                          ISO {n}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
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
