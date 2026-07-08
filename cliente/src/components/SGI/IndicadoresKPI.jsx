import { useEffect, useState } from 'react';

const NORMA_CFG = {
  '9001':  { label: 'ISO 9001',  color: '#1e3a8a', bg: '#eff6ff' },
  '14001': { label: 'ISO 14001', color: '#166534', bg: '#f0fdf4' },
  '45001': { label: 'ISO 45001', color: '#7c2d12', bg: '#fff7ed' },
};

const TIPO_META = {
  'mayor_igual': '≥',
  'menor_igual': '≤',
  'igual': '=',
};

const VACIO_KPI = { nombre: '', descripcion: '', formula: '', unidad: '', meta: '', tipo_meta: 'mayor_igual', frecuencia: 'Mensual', proceso: '', norma_sgi: '9001', responsable: '' };
const VACIO_MED = { periodo: '', valor: '', observaciones: '' };

function calcColor(kpi, valor) {
  if (valor === null || valor === undefined) return '#94a3b8';
  if (kpi.tipo_meta === 'mayor_igual') return valor >= kpi.meta ? '#16a34a' : '#dc2626';
  if (kpi.tipo_meta === 'menor_igual') return valor <= kpi.meta ? '#16a34a' : '#dc2626';
  return Math.abs(valor - kpi.meta) < 0.01 ? '#16a34a' : '#dc2626';
}

function BarraKPI({ kpi, registros }) {
  const ultimos = [...registros].sort((a, b) => a.periodo < b.periodo ? -1 : 1).slice(-6);
  if (ultimos.length === 0) return <p style={{ margin: 0, fontSize: 11, color: '#94a3b8', fontStyle: 'italic' }}>Sin mediciones registradas</p>;
  const maxVal = Math.max(...ultimos.map(r => r.valor), kpi.meta) * 1.2 || 10;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 60, marginTop: 10 }}>
      {ultimos.map(r => {
        const pct = Math.min((r.valor / maxVal) * 100, 100);
        const col = calcColor(kpi, r.valor);
        return (
          <div key={r.periodo} title={`${r.periodo}: ${r.valor} ${kpi.unidad}`} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
            <span style={{ fontSize: 9, color: col, fontWeight: 700 }}>{r.valor}</span>
            <div style={{ width: '100%', backgroundColor: '#f1f5f9', borderRadius: 4, height: 40, display: 'flex', alignItems: 'flex-end' }}>
              <div style={{ width: '100%', height: `${pct}%`, backgroundColor: col, borderRadius: 4, minHeight: 3 }} />
            </div>
            <span style={{ fontSize: 8, color: '#94a3b8', textAlign: 'center' }}>{r.periodo.slice(0, 7)}</span>
          </div>
        );
      })}
      {/* línea meta */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, paddingBottom: 14 }}>
        <span style={{ fontSize: 9, color: '#64748b', fontWeight: 700 }}>Meta</span>
        <div style={{ width: 2, height: 40, background: `repeating-linear-gradient(to bottom, #64748b 0px, #64748b 4px, transparent 4px, transparent 8px)` }} />
        <span style={{ fontSize: 8, color: '#64748b' }}>{TIPO_META[kpi.tipo_meta]}{kpi.meta}</span>
      </div>
    </div>
  );
}

export default function IndicadoresKPI() {
  const [datos, setDatos] = useState({ kpis: [], registros: [] });
  const [filtroNorma, setFiltroNorma] = useState('todos');
  const [modalKpi, setModalKpi] = useState(false);
  const [modalMed, setModalMed] = useState(null);
  const [formKpi, setFormKpi] = useState(VACIO_KPI);
  const [formMed, setFormMed] = useState(VACIO_MED);
  const [editId, setEditId] = useState(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => { cargar(); }, []);
  function cargar() { fetch('/api/sgi/kpis').then(r => r.json()).then(setDatos); }

  function regKpi(k) { return datos.registros.filter(r => r.kpi_id === k.id); }

  const kpis = filtroNorma === 'todos' ? datos.kpis : datos.kpis.filter(k => k.norma_sgi === filtroNorma);

  function abrirNuevoKpi() { setFormKpi(VACIO_KPI); setEditId(null); setModalKpi(true); }
  function abrirEditarKpi(k) {
    setFormKpi({ nombre: k.nombre, descripcion: k.descripcion || '', formula: k.formula || '', unidad: k.unidad, meta: k.meta, tipo_meta: k.tipo_meta, frecuencia: k.frecuencia, proceso: k.proceso || '', norma_sgi: k.norma_sgi, responsable: k.responsable || '' });
    setEditId(k.id); setModalKpi(true);
  }
  async function guardarKpi(e) {
    e.preventDefault(); setGuardando(true);
    await fetch(editId ? `/api/sgi/kpis/${editId}` : '/api/sgi/kpis', {
      method: editId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(formKpi),
    });
    setGuardando(false); setModalKpi(false); cargar();
  }
  async function eliminarKpi(id) {
    if (!confirm('¿Eliminar este KPI?')) return;
    await fetch(`/api/sgi/kpis/${id}`, { method: 'DELETE' }); cargar();
  }

  async function guardarMedicion(e) {
    e.preventDefault(); setGuardando(true);
    await fetch('/api/sgi/kpis/medicion', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kpi_id: modalMed.id, periodo: formMed.periodo, valor: parseFloat(formMed.valor), observaciones: formMed.observaciones }),
    });
    setGuardando(false); setModalMed(null); setFormMed(VACIO_MED); cargar();
  }

  const ultValor = (k) => {
    const regs = regKpi(k).sort((a, b) => a.periodo < b.periodo ? 1 : -1);
    return regs.length > 0 ? regs[0].valor : null;
  };

  const cumple = kpis.filter(k => { const v = ultValor(k); if (v === null) return false; return calcColor(k, v) === '#16a34a'; }).length;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>Indicadores KPI — Cláusula 9.1</h3>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748b' }}>ISO 9001:2015 · {kpis.length} indicadores · {cumple} cumpliendo meta</p>
        </div>
        <button onClick={abrirNuevoKpi} style={btnPrimario}>+ Nuevo KPI</button>
      </div>

      {/* Resumen stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 20 }}>
        {[
          { label: 'Total KPIs', val: datos.kpis.length, col: '#1e3a8a' },
          { label: 'Cumpliendo meta', val: cumple, col: '#16a34a' },
          { label: 'Sin meta alcanzada', val: kpis.filter(k => { const v = ultValor(k); return v !== null && calcColor(k, v) === '#dc2626'; }).length, col: '#dc2626' },
          { label: 'Sin mediciones', val: kpis.filter(k => ultValor(k) === null).length, col: '#94a3b8' },
        ].map(s => (
          <div key={s.label} style={{ backgroundColor: '#f8fafc', borderRadius: 10, padding: '12px 16px', border: '1.5px solid #e2e8f0' }}>
            <p style={{ margin: 0, fontSize: 22, fontWeight: 900, color: s.col }}>{s.val}</p>
            <p style={{ margin: '3px 0 0', fontSize: 11, color: '#64748b' }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Filtro norma */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {[{ id: 'todos', label: 'Todos' }, ...Object.entries(NORMA_CFG).map(([id, c]) => ({ id, label: c.label }))].map(f => (
          <button key={f.id} onClick={() => setFiltroNorma(f.id)}
            style={{ padding: '5px 14px', borderRadius: 99, fontSize: 12, fontWeight: 600, border: '1.5px solid',
              borderColor: filtroNorma === f.id ? '#1e3a8a' : '#e2e8f0',
              backgroundColor: filtroNorma === f.id ? '#1e3a8a' : '#fff',
              color: filtroNorma === f.id ? '#fff' : '#475569', cursor: 'pointer' }}>
            {f.label}
          </button>
        ))}
      </div>

      {/* Cards KPI */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 14 }}>
        {kpis.map(k => {
          const ult = ultValor(k);
          const col = calcColor(k, ult);
          const cfg = NORMA_CFG[k.norma_sgi] || NORMA_CFG['9001'];
          return (
            <div key={k.id} style={{ backgroundColor: '#fff', border: '1.5px solid #e2e8f0', borderRadius: 12, padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div style={{ flex: 1, paddingRight: 8 }}>
                  <div style={{ display: 'flex', gap: 6, marginBottom: 4, flexWrap: 'wrap' }}>
                    <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: 10, fontWeight: 700, backgroundColor: cfg.bg, color: cfg.color }}>{cfg.label}</span>
                    {k.proceso && <span style={{ padding: '2px 8px', borderRadius: 99, fontSize: 10, fontWeight: 600, backgroundColor: '#f1f5f9', color: '#64748b' }}>{k.proceso}</span>}
                  </div>
                  <h5 style={{ margin: 0, fontSize: 13, fontWeight: 800, color: '#1e293b', lineHeight: 1.3 }}>{k.nombre}</h5>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                  <span style={{ fontSize: 18, fontWeight: 900, color: col }}>{ult !== null ? `${ult}` : '–'}</span>
                  <span style={{ fontSize: 10, color: '#94a3b8' }}>{k.unidad}</span>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, marginBottom: 4 }}>
                <span style={{ fontSize: 11, color: '#64748b' }}>Meta: <strong style={{ color: '#1e293b' }}>{TIPO_META[k.tipo_meta]}{k.meta} {k.unidad}</strong></span>
                <span style={{ fontSize: 11, color: '#64748b' }}>📅 {k.frecuencia}</span>
              </div>
              <BarraKPI kpi={k} registros={regKpi(k)} />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 6, marginTop: 10, paddingTop: 10, borderTop: '1px solid #f1f5f9' }}>
                <button onClick={() => { setModalMed(k); setFormMed(VACIO_MED); }} style={{ ...btnSecundario, fontSize: 11, padding: '5px 12px' }}>+ Medición</button>
                <button onClick={() => abrirEditarKpi(k)} style={btnIcono} title="Editar">✏️</button>
                <button onClick={() => eliminarKpi(k.id)} style={btnIcono} title="Eliminar">🗑️</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal nueva medición */}
      {modalMed && (
        <div style={overlay}>
          <div style={{ ...modalBox, maxWidth: 460 }}>
            <h3 style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 800, color: '#1e293b' }}>Registrar medición</h3>
            <p style={{ margin: '0 0 18px', fontSize: 13, color: '#64748b' }}>{modalMed.nombre}</p>
            <form onSubmit={guardarMedicion}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={estiloLabel}>Período (YYYY-MM) *</label>
                  <input required type="month" value={formMed.periodo ? formMed.periodo.slice(0, 7) : ''} onChange={e => setFormMed(p => ({ ...p, periodo: e.target.value + '-01' }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Valor ({modalMed.unidad}) *</label>
                  <input required type="number" step="any" value={formMed.valor} onChange={e => setFormMed(p => ({ ...p, valor: e.target.value }))} style={estiloInput} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Observaciones</label>
                  <textarea rows={2} value={formMed.observaciones} onChange={e => setFormMed(p => ({ ...p, observaciones: e.target.value }))} style={{ ...estiloInput, resize: 'vertical' }} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
                <button type="button" onClick={() => setModalMed(null)} style={btnSecundario}>Cancelar</button>
                <button type="submit" disabled={guardando} style={btnPrimario}>{guardando ? 'Guardando...' : 'Registrar'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal KPI */}
      {modalKpi && (
        <div style={overlay}>
          <div style={{ ...modalBox, maxWidth: 620 }}>
            <h3 style={{ margin: '0 0 18px', fontSize: 16, fontWeight: 800, color: '#1e293b' }}>{editId ? 'Editar KPI' : 'Nuevo KPI'}</h3>
            <form onSubmit={guardarKpi}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Nombre del indicador *</label>
                  <input required value={formKpi.nombre} onChange={e => setFormKpi(p => ({ ...p, nombre: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Unidad de medida *</label>
                  <input required value={formKpi.unidad} onChange={e => setFormKpi(p => ({ ...p, unidad: e.target.value }))} style={estiloInput} placeholder="%, hrs, N°..." />
                </div>
                <div>
                  <label style={estiloLabel}>Meta *</label>
                  <input required type="number" step="any" value={formKpi.meta} onChange={e => setFormKpi(p => ({ ...p, meta: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Tipo de meta *</label>
                  <select value={formKpi.tipo_meta} onChange={e => setFormKpi(p => ({ ...p, tipo_meta: e.target.value }))} style={estiloInput}>
                    <option value="mayor_igual">Mayor o igual (≥)</option>
                    <option value="menor_igual">Menor o igual (≤)</option>
                    <option value="igual">Exacto (=)</option>
                  </select>
                </div>
                <div>
                  <label style={estiloLabel}>Norma SGI *</label>
                  <select value={formKpi.norma_sgi} onChange={e => setFormKpi(p => ({ ...p, norma_sgi: e.target.value }))} style={estiloInput}>
                    <option value="9001">ISO 9001</option><option value="14001">ISO 14001</option><option value="45001">ISO 45001</option>
                  </select>
                </div>
                <div>
                  <label style={estiloLabel}>Frecuencia</label>
                  <select value={formKpi.frecuencia} onChange={e => setFormKpi(p => ({ ...p, frecuencia: e.target.value }))} style={estiloInput}>
                    {['Mensual','Trimestral','Semestral','Anual'].map(f => <option key={f}>{f}</option>)}
                  </select>
                </div>
                <div>
                  <label style={estiloLabel}>Proceso asociado</label>
                  <input value={formKpi.proceso} onChange={e => setFormKpi(p => ({ ...p, proceso: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Responsable</label>
                  <input value={formKpi.responsable} onChange={e => setFormKpi(p => ({ ...p, responsable: e.target.value }))} style={estiloInput} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Fórmula de cálculo</label>
                  <input value={formKpi.formula} onChange={e => setFormKpi(p => ({ ...p, formula: e.target.value }))} style={estiloInput} placeholder="Ej: (NC cerradas / NC abiertas) × 100" />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
                <button type="button" onClick={() => setModalKpi(false)} style={btnSecundario}>Cancelar</button>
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
