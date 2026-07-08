import { useEffect, useState } from 'react';

const TIPO_CONFIG = {
  'Agua':               { color: '#0ea5e9', bg: '#e0f2fe', icono: '💧', unidad: 'm³', meta: 1750 },
  'Electricidad':       { color: '#f59e0b', bg: '#fffbeb', icono: '⚡', unidad: 'kWh', meta: 270000 },
  'Gas Natural':        { color: '#6366f1', bg: '#e0e7ff', icono: '🔥', unidad: 'm³', meta: 1200 },
  'Combustible Diésel': { color: '#64748b', bg: '#f1f5f9', icono: '⛽', unidad: 'litros', meta: 200 },
};

export default function ConsumoRecursos() {
  const [lista, setLista] = useState([]);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ mes: '', tipo: 'Agua', valor: '', unidad: 'm³', meta: '', costo: '', observaciones: '' });
  const [guardando, setGuardando] = useState(false);
  const [tipoVista, setTipoVista] = useState('Agua');

  useEffect(() => { cargar(); }, []);

  function cargar() {
    fetch('/api/sgi/consumos').then(r => r.json()).then(setLista);
  }

  function abrirNuevo() {
    const cfg = TIPO_CONFIG[tipoVista];
    setForm({ mes: '', tipo: tipoVista, valor: '', unidad: cfg.unidad, meta: cfg.meta, costo: '', observaciones: '' });
    setModal(true);
  }

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    await fetch('/api/sgi/consumos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, valor: +form.valor, meta: form.meta ? +form.meta : null, costo: form.costo ? +form.costo : null }),
    });
    setGuardando(false); setModal(false); cargar();
  }

  async function eliminar(id) {
    if (!confirm('¿Eliminar este registro?')) return;
    await fetch(`/api/sgi/consumos/${id}`, { method: 'DELETE' });
    cargar();
  }

  const datosTipo = lista.filter(c => c.tipo === tipoVista).sort((a, b) => a.mes.localeCompare(b.mes));
  const cfg = TIPO_CONFIG[tipoVista];

  // Tendencia: último mes vs penúltimo
  const ultimo = datosTipo[datosTipo.length - 1];
  const penultimo = datosTipo[datosTipo.length - 2];
  const variacion = ultimo && penultimo && penultimo.valor > 0
    ? (((ultimo.valor - penultimo.valor) / penultimo.valor) * 100).toFixed(1)
    : null;

  // Promedio
  const promedio = datosTipo.length > 0
    ? Math.round(datosTipo.reduce((s, d) => s + d.valor, 0) / datosTipo.length)
    : 0;

  const maxValor = Math.max(...datosTipo.map(d => d.valor), cfg.meta || 0, 1);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>Consumo de Recursos — Cláusula 8.1</h3>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: '#64748b' }}>Seguimiento mensual · ISO 14001 · Mall Calama</p>
        </div>
        <button onClick={abrirNuevo} style={{ ...btnPrimario, backgroundColor: cfg.color }}>+ Registrar consumo</button>
      </div>

      {/* Selector de tipo */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20, flexWrap: 'wrap' }}>
        {Object.entries(TIPO_CONFIG).map(([tipo, c]) => (
          <button key={tipo} onClick={() => setTipoVista(tipo)} style={{
            padding: '8px 16px', borderRadius: 10, border: '1.5px solid',
            borderColor: tipoVista === tipo ? c.color : '#e2e8f0',
            backgroundColor: tipoVista === tipo ? c.bg : '#fff',
            color: tipoVista === tipo ? c.color : '#475569',
            fontSize: 13, fontWeight: tipoVista === tipo ? 700 : 500, cursor: 'pointer',
          }}>
            {c.icono} {tipo}
          </button>
        ))}
      </div>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 24 }}>
        {[
          { label: `Último registro`, valor: ultimo ? `${ultimo.valor.toLocaleString('es-CL')} ${cfg.unidad}` : '—', color: cfg.color, bg: cfg.bg },
          { label: 'Meta mensual', valor: cfg.meta ? `${cfg.meta.toLocaleString('es-CL')} ${cfg.unidad}` : '—', color: '#166534', bg: '#dcfce7' },
          { label: 'Promedio 2026', valor: `${promedio.toLocaleString('es-CL')} ${cfg.unidad}`, color: '#475569', bg: '#f8fafc' },
          {
            label: 'Variación último mes',
            valor: variacion !== null ? `${variacion > 0 ? '+' : ''}${variacion}%` : '—',
            color: variacion !== null ? (parseFloat(variacion) > 0 ? '#dc2626' : '#16a34a') : '#475569',
            bg: variacion !== null ? (parseFloat(variacion) > 0 ? '#fee2e2' : '#dcfce7') : '#f8fafc',
          },
        ].map(m => (
          <div key={m.label} style={{ backgroundColor: m.bg, borderRadius: 10, padding: '14px 16px', textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: 18, fontWeight: 800, color: m.color }}>{m.valor}</p>
            <p style={{ margin: '2px 0 0', fontSize: 11, color: '#64748b' }}>{m.label}</p>
          </div>
        ))}
      </div>

      {/* Gráfico de barras horizontal simple */}
      {datosTipo.length > 0 && (
        <div style={{ marginBottom: 24 }}>
          <p style={{ fontSize: 12, fontWeight: 700, color: '#64748b', margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {cfg.icono} Evolución mensual — {tipoVista} ({cfg.unidad})
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {datosTipo.map((d) => {
              const pct = (d.valor / maxValor) * 100;
              const superaMeta = cfg.meta && d.valor > cfg.meta;
              return (
                <div key={d.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#475569', minWidth: 72 }}>{d.mes}</span>
                  <div style={{ flex: 1, height: 28, backgroundColor: '#f1f5f9', borderRadius: 6, overflow: 'hidden', position: 'relative' }}>
                    <div style={{
                      width: `${pct}%`, height: '100%', borderRadius: 6,
                      backgroundColor: superaMeta ? '#fca5a5' : cfg.color,
                      opacity: 0.85, transition: 'width 0.4s',
                      display: 'flex', alignItems: 'center', paddingLeft: 8,
                    }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: superaMeta ? '#7f1d1d' : '#fff', whiteSpace: 'nowrap' }}>
                        {d.valor.toLocaleString('es-CL')} {cfg.unidad}
                      </span>
                    </div>
                    {/* Línea de meta */}
                    {cfg.meta && (
                      <div style={{
                        position: 'absolute', top: 0, bottom: 0, left: `${(cfg.meta / maxValor) * 100}%`,
                        width: 2, backgroundColor: '#166534', opacity: 0.7,
                      }} title={`Meta: ${cfg.meta}`} />
                    )}
                  </div>
                  {superaMeta && <span style={{ fontSize: 11, color: '#dc2626', fontWeight: 700, whiteSpace: 'nowrap' }}>▲ sobre meta</span>}
                  {!superaMeta && cfg.meta && <span style={{ fontSize: 11, color: '#16a34a', whiteSpace: 'nowrap' }}>✓</span>}
                </div>
              );
            })}
          </div>
          {cfg.meta && (
            <p style={{ fontSize: 11, color: '#64748b', marginTop: 8 }}>
              <span style={{ display: 'inline-block', width: 12, height: 2, backgroundColor: '#166534', marginRight: 4, verticalAlign: 'middle' }} />
              Línea verde = meta mensual ({cfg.meta.toLocaleString('es-CL')} {cfg.unidad})
            </p>
          )}
        </div>
      )}

      {/* Tabla detalle */}
      <div style={{ overflowX: 'auto', borderRadius: 12, border: '1px solid #e2e8f0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
          <thead>
            <tr style={{ backgroundColor: '#f8fafc' }}>
              {['Mes', 'Consumo', 'Meta', 'Diferencia', 'Costo estimado', 'Observaciones', ''].map(h => (
                <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: '#475569', borderBottom: '1px solid #e2e8f0', whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {datosTipo.length === 0 && (
              <tr><td colSpan={7} style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>Sin registros para {tipoVista}</td></tr>
            )}
            {[...datosTipo].reverse().map((d, i) => {
              const diff = cfg.meta ? d.valor - cfg.meta : null;
              return (
                <tr key={d.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc' }}>
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: '#1e3a8a' }}>{d.mes}</td>
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: '#1e293b' }}>
                    {d.valor.toLocaleString('es-CL')} {cfg.unidad}
                  </td>
                  <td style={{ padding: '10px 12px', color: '#64748b' }}>
                    {d.meta ? `${(+d.meta).toLocaleString('es-CL')} ${cfg.unidad}` : '—'}
                  </td>
                  <td style={{ padding: '10px 12px', fontWeight: 700, color: diff !== null ? (diff > 0 ? '#dc2626' : '#16a34a') : '#94a3b8' }}>
                    {diff !== null ? `${diff > 0 ? '+' : ''}${diff.toLocaleString('es-CL')} ${cfg.unidad}` : '—'}
                  </td>
                  <td style={{ padding: '10px 12px', color: '#475569' }}>
                    {d.costo ? `$${(+d.costo).toLocaleString('es-CL')}` : '—'}
                  </td>
                  <td style={{ padding: '10px 12px', color: '#475569', maxWidth: 180 }}>{d.observaciones || '—'}</td>
                  <td style={{ padding: '10px 12px' }}>
                    <button onClick={() => eliminar(d.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14 }}>🗑️</button>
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
          <div style={{ ...modalBox, maxWidth: 480 }}>
            <h3 style={{ margin: '0 0 18px', fontSize: 16, fontWeight: 800, color: '#1e293b' }}>Registrar consumo de {form.tipo}</h3>
            <form onSubmit={guardar}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={estiloLabel}>Mes *</label>
                  <input type="month" required value={form.mes} onChange={e => setForm(p => ({ ...p, mes: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Tipo de recurso</label>
                  <select value={form.tipo} onChange={e => {
                    const c = TIPO_CONFIG[e.target.value];
                    setForm(p => ({ ...p, tipo: e.target.value, unidad: c.unidad, meta: c.meta }));
                  }} style={estiloInput}>
                    {Object.keys(TIPO_CONFIG).map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label style={estiloLabel}>Consumo ({form.unidad}) *</label>
                  <input type="number" min={0} step={0.1} required value={form.valor} onChange={e => setForm(p => ({ ...p, valor: e.target.value }))} style={estiloInput} />
                </div>
                <div>
                  <label style={estiloLabel}>Meta ({form.unidad})</label>
                  <input type="number" min={0} value={form.meta} onChange={e => setForm(p => ({ ...p, meta: e.target.value }))} style={estiloInput} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Costo estimado ($)</label>
                  <input type="number" min={0} value={form.costo} onChange={e => setForm(p => ({ ...p, costo: e.target.value }))} style={estiloInput} />
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={estiloLabel}>Observaciones</label>
                  <textarea rows={2} value={form.observaciones} onChange={e => setForm(p => ({ ...p, observaciones: e.target.value }))} style={{ ...estiloInput, resize: 'vertical' }} />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
                <button type="button" onClick={() => setModal(false)} style={btnSecundario}>Cancelar</button>
                <button type="submit" disabled={guardando} style={{ ...btnPrimario, backgroundColor: cfg.color }}>
                  {guardando ? 'Guardando...' : 'Registrar'}
                </button>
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
const estiloLabel = { display: 'block', fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 5 };
const estiloInput = { width: '100%', borderRadius: 8, border: '1.5px solid #e2e8f0', padding: '8px 12px', fontSize: 13, outline: 'none', fontFamily: 'inherit', color: '#1e293b', boxSizing: 'border-box' };
