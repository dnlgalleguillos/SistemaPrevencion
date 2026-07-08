import { useEffect, useState } from 'react';

const ENTRADAS = [
  { key: 'entrada_desempeno_kpi',      label: '📊 Desempeño de indicadores KPI' },
  { key: 'entrada_nc_capa',            label: '⚠️ NC y acciones correctivas (CAPA)' },
  { key: 'entrada_auditorias',         label: '🔍 Resultados de auditorías' },
  { key: 'entrada_partes_interesadas', label: '👥 Cambios en partes interesadas' },
  { key: 'entrada_riesgos',            label: '🎯 Riesgos y oportunidades' },
  { key: 'entrada_objetivos',          label: '📋 Estado de objetivos SGI' },
  { key: 'entrada_recursos',           label: '💰 Adecuación de recursos' },
];

const SALIDAS = [
  { key: 'salida_oportunidades', label: '💡 Oportunidades de mejora' },
  { key: 'salida_cambios',       label: '🔄 Cambios necesarios en el SGI' },
  { key: 'salida_recursos',      label: '💰 Decisiones sobre recursos' },
];

const VACIO = {
  codigo: '', fecha: '', participantes: '',
  entrada_desempeno_kpi: '', entrada_nc_capa: '', entrada_auditorias: '',
  entrada_partes_interesadas: '', entrada_riesgos: '', entrada_objetivos: '', entrada_recursos: '',
  salida_oportunidades: '', salida_cambios: '', salida_recursos: '',
  conclusion: '', proxima_revision: '',
};

function generarCodigo() {
  return `RD-${new Date().getFullYear()}-0${Math.floor(Math.random() * 9) + 1}`;
}

function SeccionTexto({ items, datos }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {items.filter(it => datos[it.key]).map(it => (
        <div key={it.key} style={{ borderLeft: '3px solid #e2e8f0', paddingLeft: 14 }}>
          <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.4 }}>{it.label}</p>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: '#1e293b', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{datos[it.key]}</p>
        </div>
      ))}
    </div>
  );
}

export default function RevisionDireccion() {
  const [lista, setLista] = useState([]);
  const [modal, setModal] = useState(false);
  const [detalle, setDetalle] = useState(null);
  const [form, setForm] = useState(VACIO);
  const [editId, setEditId] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [seccionModal, setSeccionModal] = useState('entradas');

  useEffect(() => { cargar(); }, []);
  function cargar() { fetch('/api/sgi/revision-direccion').then(r => r.json()).then(setLista); }

  function abrirNueva() {
    setForm({ ...VACIO, codigo: generarCodigo(), fecha: new Date().toISOString().slice(0, 10) });
    setEditId(null); setSeccionModal('entradas'); setModal(true);
  }
  function abrirEditar(r) {
    setForm({
      codigo: r.codigo, fecha: r.fecha, participantes: r.participantes || '',
      entrada_desempeno_kpi: r.entrada_desempeno_kpi || '', entrada_nc_capa: r.entrada_nc_capa || '',
      entrada_auditorias: r.entrada_auditorias || '', entrada_partes_interesadas: r.entrada_partes_interesadas || '',
      entrada_riesgos: r.entrada_riesgos || '', entrada_objetivos: r.entrada_objetivos || '',
      entrada_recursos: r.entrada_recursos || '', salida_oportunidades: r.salida_oportunidades || '',
      salida_cambios: r.salida_cambios || '', salida_recursos: r.salida_recursos || '',
      conclusion: r.conclusion || '', proxima_revision: r.proxima_revision || '',
    });
    setEditId(r.id); setDetalle(null); setSeccionModal('entradas'); setModal(true);
  }
  async function guardar(e) {
    e.preventDefault(); setGuardando(true);
    await fetch(editId ? `/api/sgi/revision-direccion/${editId}` : '/api/sgi/revision-direccion', {
      method: editId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
    });
    setGuardando(false); setModal(false); cargar();
  }
  async function eliminar(id) {
    if (!confirm('¿Eliminar esta revisión?')) return;
    await fetch(`/api/sgi/revision-direccion/${id}`, { method: 'DELETE' }); cargar();
  }

  const SECCIONES_MODAL = [
    { id: 'entradas',  label: '📥 Entradas (9.3.2)' },
    { id: 'salidas',   label: '📤 Salidas (9.3.3)' },
    { id: 'cierre',    label: '✅ Conclusión' },
  ];

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>Revisión por la Dirección — Cláusula 9.3</h3>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748b' }}>ISO 9001 / 14001 / 45001 · {lista.length} revisiones registradas · Ciclo PDCA</p>
        </div>
        <button onClick={abrirNueva} style={btnPrimario}>+ Nueva revisión</button>
      </div>

      {/* Cards de revisiones */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {lista.map(r => (
          <div key={r.id} style={{ backgroundColor: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 14, padding: '20px 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
              <div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                  <span style={{ padding: '2px 10px', borderRadius: 99, fontSize: 10, fontWeight: 700, backgroundColor: '#f5f3ff', color: '#7c3aed' }}>{r.codigo}</span>
                  <span style={{ padding: '2px 10px', borderRadius: 99, fontSize: 10, fontWeight: 700, backgroundColor: '#f0fdf4', color: '#166534' }}>SGI Integrado</span>
                </div>
                <h4 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: '#1e293b' }}>Revisión por la Dirección — {r.fecha}</h4>
                {r.participantes && <p style={{ margin: '4px 0 0', fontSize: 12, color: '#64748b', lineHeight: 1.4 }}>👥 {r.participantes}</p>}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => setDetalle(r)} style={{ ...btnSecundario, fontSize: 11, padding: '6px 14px' }}>Ver completo</button>
                <button onClick={() => abrirEditar(r)} style={btnIcono} title="Editar">✏️</button>
                <button onClick={() => eliminar(r.id)} style={btnIcono} title="Eliminar">🗑️</button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div>
                <p style={{ margin: '0 0 8px', fontSize: 11, fontWeight: 700, color: '#1d4ed8', textTransform: 'uppercase', letterSpacing: 0.4 }}>Entradas analizadas</p>
                {ENTRADAS.filter(e => r[e.key]).map(e => (
                  <p key={e.key} style={{ margin: '0 0 4px', fontSize: 12, color: '#475569', display: 'flex', gap: 6 }}>
                    <span>✓</span><span>{e.label.replace(/^[^\s]+\s/, '')}</span>
                  </p>
                ))}
              </div>
              <div>
                <p style={{ margin: '0 0 8px', fontSize: 11, fontWeight: 700, color: '#16a34a', textTransform: 'uppercase', letterSpacing: 0.4 }}>Salidas / Decisiones</p>
                {SALIDAS.filter(s => r[s.key]).map(s => (
                  <p key={s.key} style={{ margin: '0 0 4px', fontSize: 12, color: '#475569', display: 'flex', gap: 6 }}>
                    <span>✓</span><span>{s.label.replace(/^[^\s]+\s/, '')}</span>
                  </p>
                ))}
              </div>
            </div>

            {r.conclusion && (
              <div style={{ marginTop: 14, paddingTop: 12, borderTop: '1px solid #f1f5f9' }}>
                <p style={{ margin: 0, fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.4 }}>Conclusión</p>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: '#1e293b', lineHeight: 1.5 }}>{r.conclusion}</p>
              </div>
            )}
            {r.proxima_revision && (
              <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ fontSize: 11, color: '#94a3b8' }}>📅 Próxima revisión:</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: '#7c3aed' }}>{r.proxima_revision}</span>
              </div>
            )}
          </div>
        ))}
        {lista.length === 0 && (
          <div style={{ padding: 32, textAlign: 'center', color: '#94a3b8', fontSize: 13, backgroundColor: '#f8fafc', borderRadius: 14, border: '1.5px dashed #e2e8f0' }}>
            No hay revisiones por la dirección registradas
          </div>
        )}
      </div>

      {/* Modal detalle completo */}
      {detalle && (
        <div style={overlay}>
          <div style={{ ...modalBox, maxWidth: 740 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
              <div>
                <span style={{ padding: '2px 10px', borderRadius: 99, fontSize: 10, fontWeight: 700, backgroundColor: '#f5f3ff', color: '#7c3aed' }}>{detalle.codigo}</span>
                <h3 style={{ margin: '8px 0 4px', fontSize: 16, fontWeight: 800, color: '#1e293b' }}>Revisión por la Dirección — {detalle.fecha}</h3>
                {detalle.participantes && <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>👥 {detalle.participantes}</p>}
              </div>
              <button onClick={() => setDetalle(null)} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8' }}>✕</button>
            </div>

            <div style={{ marginBottom: 16 }}>
              <h4 style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 800, color: '#1d4ed8', display: 'flex', alignItems: 'center', gap: 6 }}>
                📥 Entradas revisadas (Cláusula 9.3.2)
              </h4>
              <SeccionTexto items={ENTRADAS} datos={detalle} />
            </div>

            <div style={{ marginBottom: 16, paddingTop: 16, borderTop: '1px solid #f1f5f9' }}>
              <h4 style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 800, color: '#16a34a', display: 'flex', alignItems: 'center', gap: 6 }}>
                📤 Salidas de la revisión (Cláusula 9.3.3)
              </h4>
              <SeccionTexto items={SALIDAS} datos={detalle} />
            </div>

            {detalle.conclusion && (
              <div style={{ paddingTop: 14, borderTop: '1px solid #f1f5f9' }}>
                <p style={{ margin: '0 0 6px', fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase' }}>✅ Conclusión general</p>
                <p style={{ margin: 0, fontSize: 13, color: '#1e293b', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{detalle.conclusion}</p>
              </div>
            )}
            {detalle.proxima_revision && (
              <p style={{ margin: '12px 0 0', fontSize: 12, color: '#7c3aed', fontWeight: 700 }}>📅 Próxima revisión: {detalle.proxima_revision}</p>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18 }}>
              <button onClick={() => { abrirEditar(detalle); setDetalle(null); }} style={btnPrimario}>Editar</button>
              <button onClick={() => setDetalle(null)} style={btnSecundario}>Cerrar</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal formulario */}
      {modal && (
        <div style={overlay}>
          <div style={{ ...modalBox, maxWidth: 700 }}>
            <h3 style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 800, color: '#1e293b' }}>{editId ? 'Editar revisión' : 'Nueva Revisión por la Dirección'}</h3>
            <p style={{ margin: '0 0 18px', fontSize: 12, color: '#64748b' }}>Cláusula 9.3 ISO 9001/14001/45001</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 13, marginBottom: 18 }}>
              <div>
                <label style={estiloLabel}>Código *</label>
                <input required value={form.codigo} onChange={e => setForm(p => ({ ...p, codigo: e.target.value }))} style={estiloInput} />
              </div>
              <div>
                <label style={estiloLabel}>Fecha de revisión *</label>
                <input required type="date" value={form.fecha} onChange={e => setForm(p => ({ ...p, fecha: e.target.value }))} style={estiloInput} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={estiloLabel}>Participantes</label>
                <input value={form.participantes} onChange={e => setForm(p => ({ ...p, participantes: e.target.value }))} style={estiloInput} placeholder="Gerente General, Jefes de área..." />
              </div>
            </div>

            {/* Tabs internos del modal */}
            <div style={{ display: 'flex', gap: 4, marginBottom: 16, backgroundColor: '#f1f5f9', padding: 4, borderRadius: 10 }}>
              {SECCIONES_MODAL.map(s => (
                <button key={s.id} onClick={() => setSeccionModal(s.id)}
                  style={{ flex: 1, padding: '7px 10px', borderRadius: 8, border: 'none', cursor: 'pointer', fontSize: 11, fontWeight: seccionModal === s.id ? 800 : 500,
                    backgroundColor: seccionModal === s.id ? '#fff' : 'transparent',
                    color: seccionModal === s.id ? '#7c3aed' : '#64748b',
                    boxShadow: seccionModal === s.id ? '0 1px 4px rgba(0,0,0,0.1)' : 'none' }}>
                  {s.label}
                </button>
              ))}
            </div>

            <form onSubmit={guardar}>
              {seccionModal === 'entradas' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {ENTRADAS.map(e => (
                    <div key={e.key}>
                      <label style={estiloLabel}>{e.label}</label>
                      <textarea rows={3} value={form[e.key]} onChange={ev => setForm(p => ({ ...p, [e.key]: ev.target.value }))} style={{ ...estiloInput, resize: 'vertical' }} placeholder={`Resultado de: ${e.label.replace(/^[^\s]+\s/, '')}`} />
                    </div>
                  ))}
                </div>
              )}

              {seccionModal === 'salidas' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {SALIDAS.map(s => (
                    <div key={s.key}>
                      <label style={estiloLabel}>{s.label}</label>
                      <textarea rows={3} value={form[s.key]} onChange={ev => setForm(p => ({ ...p, [s.key]: ev.target.value }))} style={{ ...estiloInput, resize: 'vertical' }} />
                    </div>
                  ))}
                </div>
              )}

              {seccionModal === 'cierre' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div>
                    <label style={estiloLabel}>Conclusión general de la revisión</label>
                    <textarea rows={5} value={form.conclusion} onChange={e => setForm(p => ({ ...p, conclusion: e.target.value }))} style={{ ...estiloInput, resize: 'vertical' }} placeholder="Resumen ejecutivo, estado del SGI, compromisos de la dirección..." />
                  </div>
                  <div>
                    <label style={estiloLabel}>Fecha de próxima revisión</label>
                    <input type="date" value={form.proxima_revision} onChange={e => setForm(p => ({ ...p, proxima_revision: e.target.value }))} style={estiloInput} />
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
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
const btnPrimario = { padding: '9px 20px', borderRadius: 9, border: 'none', backgroundColor: '#7c3aed', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' };
const btnSecundario = { padding: '9px 20px', borderRadius: 9, border: '1.5px solid #e2e8f0', backgroundColor: '#fff', color: '#475569', fontSize: 13, fontWeight: 600, cursor: 'pointer' };
const btnIcono = { background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, padding: '0 2px' };
const estiloLabel = { display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 5 };
const estiloInput = { width: '100%', borderRadius: 8, border: '1.5px solid #e2e8f0', padding: '8px 12px', fontSize: 13, outline: 'none', fontFamily: 'inherit', color: '#1e293b', boxSizing: 'border-box' };
