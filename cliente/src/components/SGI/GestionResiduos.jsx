import { useEffect, useState } from 'react';

const TIPO_CONFIG = {
  'Domiciliario': { color: '#475569', bg: '#f1f5f9', icono: '🗑' },
  'Reciclable':   { color: '#16a34a', bg: '#dcfce7', icono: '♻' },
  'Orgánico':     { color: '#92400e', bg: '#fef3c7', icono: '🌱' },
  'Peligroso':    { color: '#dc2626', bg: '#fee2e2', icono: '☣' },
  'RAEE':         { color: '#7c3aed', bg: '#ede9fe', icono: '💻' },
  'Escombros':    { color: '#b45309', bg: '#fef9c3', icono: '🧱' },
};

const VACIO = { mes: '', tipo_residuo: 'Domiciliario', descripcion: '', cantidad_kg: '', gestor_autorizado: '', disposicion_final: '', numero_manifiesto: '', observaciones: '' };

export default function GestionResiduos() {
  const [lista, setLista] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(VACIO);
  const [editId, setEditId] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [filtroMes, setFiltroMes] = useState('Todos');

  useEffect(() => { cargar(); }, []);

  function cargar() {
    fetch('/api/sgi/residuos').then(r => r.json()).then(setLista);
  }

  const meses = ['Todos', ...new Set(lista.map(r => r.mes))].sort().reverse();
  const filtrados = filtroMes === 'Todos' ? lista : lista.filter(r => r.mes === filtroMes);

  // Agregados para el mes seleccionado
  const totalKg = filtrados.reduce((s, r) => s + r.cantidad_kg, 0);
  const porTipo = Object.keys(TIPO_CONFIG).map(t => ({
    tipo: t, kg: filtrados.filter(r => r.tipo_residuo === t).reduce((s, r) => s + r.cantidad_kg, 0),
  })).filter(t => t.kg > 0);
  const pctReciclaje = totalKg > 0
    ? Math.round((filtrados.filter(r => r.tipo_residuo === 'Reciclable').reduce((s, r) => s + r.cantidad_kg, 0) / totalKg) * 100)
    : 0;

  function abrirNuevo() { setForm(VACIO); setEditId(null); setModal(true); }
  function abrirEditar(r) {
    setForm({ mes: r.mes, tipo_residuo: r.tipo_residuo, descripcion: r.descripcion || '', cantidad_kg: r.cantidad_kg,
      gestor_autorizado: r.gestor_autorizado || '', disposicion_final: r.disposicion_final || '',
      numero_manifiesto: r.numero_manifiesto || '', observaciones: r.observaciones || '' });
    setEditId(r.id); setModal(true);
  }

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    await fetch(editId ? `/api/sgi/residuos/${editId}` : '/api/sgi/residuos', {
      method: editId ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, cantidad_kg: +form.cantidad_kg }),
    });
    setGuardando(false); setModal(false); cargar();
  }

  async function eliminar(id) {
    if (!confirm('¿Eliminar este registro?')) return;
    await fetch(`/api/sgi/residuos/${id}`, { method: 'DELETE' });
    cargar();
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>Gestión de Residuos — Cláusula 8.1</h3>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748b' }}>Registro mensual de residuos generados · Mall Calama</p>
        </div>
        <button onClick={abrirNuevo} style={btnPrimario}>+ Registrar residuos</button>
      </div>

      {/* Filtro por mes */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, alignItems: 'center', flexWrap: 'wrap' }}>
        <select value={filtroMes} onChange={e => setFiltroMes(e.target.value)} style={estiloSelect}>
          {meses.map(m => <option key={m} value={m}>{m === 'Todos' ? 'Todos los meses' : m}</option>)}
        </select>
      </div>

      {/* Tarjetas resumen */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 18 }}>
        <div style={{ backgroundColor: '#eff6ff', borderRadius: 10, padding: '12px 14px', textAlign: 'center' }}>
          <p style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#1e3a8a' }}>{(totalKg / 1000).toFixed(1)} t</p>
          <p style={{ margin: '2px 0 0', fontSize: 11, color: '#64748b' }}>Total generado</p>
        </div>
        <div style={{ backgroundColor: '#dcfce7', borderRadius: 10, padding: '12px 14px', textAlign: 'center' }}>
          <p style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#166534' }}>{pctReciclaje}%</p>
          <p style={{ margin: '2px 0 0', fontSize: 11, color: '#64748b' }}>Tasa de reciclaje</p>
        </div>
        {porTipo.map(t => (
          <div key={t.tipo} style={{ backgroundColor: TIPO_CONFIG[t.tipo].bg, borderRadius: 10, padding: '12px 14px', textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: 18, fontWeight: 800, color: TIPO_CONFIG[t.tipo].color }}>{(t.kg / 1000).toFixed(1)} t</p>
            <p style={{ margin: '2px 0 0', fontSize: 11, color: '#64748b' }}>{TIPO_CONFIG[t.tipo].icono} {t.tipo}</p>
          </div>
        ))}
      </div>

      {/* Barra de composición */}
      {totalKg > 0 && (
        <div style={{ marginBottom: 18 }}>
          <p style={{ fontSize: 11, color: '#64748b', margin: '0 0 6px', fontWeight: 600 }}>Composición de residuos</p>
          <div style={{ height: 20, backgroundColor: '#f1f5f9', borderRadius: 99, overflow: 'hidden', display: 'flex' }}>
            {porTipo.map(t => (
              <div key={t.tipo} title={`${t.tipo}: ${t.kg} kg`} style={{
                width: `${(t.kg / totalKg) * 100}%`, backgroundColor: TIPO_CONFIG[t.tipo].color,
                opacity: 0.8, transition: 'width 0.5s', minWidth: t.kg > 0 ? 2 : 0,
              }} />
            ))}
          </div>
          <div style={{ display: 'flex', gap: 12, marginTop: 6, flexWrap: 'wrap' }}>
            {porTipo.map(t => (
              <span key={t.tipo} style={{ fontSize: 10, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, backgroundColor: TIPO_CONFIG[t.tipo].color, display: 'inline-block' }} />
                {t.tipo}: {Math.round((t.kg / totalKg) * 100)}%
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Tabla */}
      <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid #e2e8f0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc' }}>
              {['Mes', 'Tipo', 'Descripción', 'Cantidad (kg)', 'Gestor Autorizado', 'Disposición Final', 'N° Manifiesto', ''].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: '#475569', borderBottom: '1px solid #e2e8f0', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtrados.length === 0 && (
              <tr><td colSpan={8} style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>No hay registros</td></tr>
            )}
            {filtrados.map((r, i) => {
              const tc = TIPO_CONFIG[r.tipo_residuo] || TIPO_CONFIG['Domiciliario'];
              return (
                <tr key={r.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: '#1e3a8a' }}>{r.mes}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <span style={{ padding: '3px 8px', borderRadius: 99, fontSize: 11, fontWeight: 700, backgroundColor: tc.bg, color: tc.color }}>
                      {tc.icono} {r.tipo_residuo}
                    </span>
                  </td>
                  <td style={{ padding: '10px 12px', color: '#475569', maxWidth: 200 }}>{r.descripcion}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: '#1e293b', textAlign: 'right' }}>
                    {r.cantidad_kg.toLocaleString('es-CL')} kg
                  </td>
                  <td style={{ padding: '10px 12px', color: '#475569' }}>{r.gestor_autorizado || '—'}</td>
                  <td style={{ padding: '10px 12px', color: '#475569' }}>{r.disposicion_final || '—'}</td>
                  <td style={{ padding: '10px 12px', color: r.numero_manifiesto ? '#1e3a8a' : '#cbd5e1', fontWeight: r.numero_manifiesto ? 700 : 400 }}>
                    {r.numero_manifiesto || '—'}
                  </td>
                  <td style={{ padding: '10px 12px', whiteSpace: 'nowrap' }}>
                    <button onClick={() => abrirEditar(r)} style={btnIcono}>✏️</button>
                    <button onClick={() => eliminar(r.id)} style={btnIcono}>🗑️</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {modal && (
        <div style={overlay}>
          <div style={{ ...modalBox, maxWidth: 580 }}>
            <h3 style={{ margin: '0 0 18px', fontSize: 16, fontWeight: 800, color: '#1e293b' }}>
              {editId ? 'Editar registro' : 'Registrar residuos'}
            </h3>
            <form onSubmit={guardar}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={estiloLabel}>Mes *</label>
                  <input type="month" required value={form.mes} onChange={e => setForm(p => ({ ...p, mes: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Tipo de residuo *</label>
                  <select value={form.tipo_residuo} onChange={e => setForm(p => ({ ...p, tipo_residuo: e.target.value }))} style={estiloInput}>
                    {Object.keys(TIPO_CONFIG).map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Descripción</label>
                  <input value={form.descripcion} onChange={e => setForm(p => ({ ...p, descripcion: e.target.value }))} style={estiloInput} placeholder="Descripción del residuo" />
                </div>
                <div>
                  <label style={estiloLabel}>Cantidad (kg) *</label>
                  <input type="number" min={0} step={0.1} required value={form.cantidad_kg} onChange={e => setForm(p => ({ ...p, cantidad_kg: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Gestor autorizado</label>
                  <input value={form.gestor_autorizado} onChange={e => setForm(p => ({ ...p, gestor_autorizado: e.target.value }))} style={estiloInput} placeholder="Empresa gestora" />
                </div>
                <div>
                  <label style={estiloLabel}>Disposición final</label>
                  <input value={form.disposicion_final} onChange={e => setForm(p => ({ ...p, disposicion_final: e.target.value }))} style={estiloInput} placeholder="Relleno sanitario, reciclaje..." />
                </div>
                <div>
                  <label style={estiloLabel}>N° Manifiesto (RESPEL)</label>
                  <input value={form.numero_manifiesto} onChange={e => setForm(p => ({ ...p, numero_manifiesto: e.target.value }))} style={estiloInput} placeholder="Solo residuos peligrosos" />
                </div>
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

const overlay = { position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 };
const modalBox = { backgroundColor: '#fff', borderRadius: 14, padding: 28, width: '100%', maxHeight: '92vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.25)' };
const btnPrimario = { padding: '9px 20px', borderRadius: 9, border: 'none', backgroundColor: '#166534', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' };
const btnSecundario = { padding: '9px 20px', borderRadius: 9, border: '1.5px solid #e2e8f0', backgroundColor: '#fff', color: '#475569', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
const btnIcono = { background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, padding: '0 3px' };
const estiloLabel = { display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 5 };
const estiloInput = { width: '100%', borderRadius: 8, border: '1.5px solid #e2e8f0', padding: '8px 12px', fontSize: 13, outline: 'none', fontFamily: 'inherit', color: '#1e293b', boxSizing: 'border-box' };
const estiloSelect = { padding: '8px 12px', borderRadius: 8, border: '1.5px solid #e2e8f0', fontSize: 12, outline: 'none', color: '#475569', backgroundColor: '#fff', cursor: 'pointer' };
