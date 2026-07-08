import { useEffect, useState } from 'react';
import { exportarAcuerdosCSV } from '../../utils/exportarAcuerdosExcel';

function formatFecha(f) {
  if (!f) return '—';
  const [y, m, d] = f.split('-');
  return `${d}/${m}/${y}`;
}

function diasHasta(plazo) {
  if (!plazo) return null;
  const diff = new Date(plazo) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function Semaforo({ estado, plazo }) {
  const dias = diasHasta(plazo);
  if (estado === 'implementado') return <span style={{ fontSize: 16 }}>🟢</span>;
  if (estado === 'vencido' || (dias !== null && dias < 0 && estado !== 'implementado')) return <span style={{ fontSize: 16 }}>🔴</span>;
  if (dias !== null && dias <= 7) return <span style={{ fontSize: 16 }}>🟠</span>;
  if (dias !== null && dias <= 15) return <span style={{ fontSize: 16 }}>🟡</span>;
  return <span style={{ fontSize: 16 }}>⚪</span>;
}

const ESTADO_LABELS = { pendiente: 'Pendiente', en_proceso: 'En proceso', implementado: 'Implementado', vencido: 'Vencido' };
const ESTADO_COLORS = { pendiente: { bg: '#fef9c3', color: '#ca8a04' }, en_proceso: { bg: '#eff6ff', color: '#1e3a8a' }, implementado: { bg: '#dcfce7', color: '#16a34a' }, vencido: { bg: '#fef2f2', color: '#dc2626' } };
const PRIO_COLORS = { alta: '#dc2626', media: '#ca8a04', baja: '#16a34a' };

function ModalActualizarAcuerdo({ acuerdo, onGuardar, onCerrar }) {
  const [form, setForm] = useState({
    estado: acuerdo.estado,
    porcentaje_avance: acuerdo.porcentaje_avance || 0,
    descripcion_avance: acuerdo.descripcion_avance || '',
    fecha_implementacion: acuerdo.fecha_implementacion || '',
  });

  const guardar = async () => {
    await fetch(`/api/cphs/acuerdos/${acuerdo.id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
    });
    onGuardar();
    onCerrar();
  };

  const estiloInput = { width: '100%', padding: '8px 12px', borderRadius: 8, border: '1.5px solid #e2e8f0', fontSize: 13, boxSizing: 'border-box' };
  const estiloLabel = { display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 4 };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, backgroundColor: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ backgroundColor: '#fff', borderRadius: 14, padding: 24, width: '100%', maxWidth: 480, boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: 15, fontWeight: 800, color: '#1e293b', margin: 0 }}>Actualizar estado del acuerdo</h3>
          <button onClick={onCerrar} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: '#94a3b8' }}>✕</button>
        </div>
        <div style={{ fontSize: 13, color: '#64748b', marginBottom: 16, backgroundColor: '#f8fafc', padding: '8px 12px', borderRadius: 8 }}>
          {acuerdo.descripcion}
        </div>
        <div style={{ marginBottom: 12 }}>
          <label style={estiloLabel}>Estado *</label>
          <select style={estiloInput} value={form.estado} onChange={(e) => setForm((f) => ({ ...f, estado: e.target.value }))}>
            <option value="pendiente">Pendiente</option>
            <option value="en_proceso">En proceso</option>
            <option value="implementado">Implementado</option>
            <option value="vencido">Vencido</option>
          </select>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label style={estiloLabel}>% de implementación: {form.porcentaje_avance}%</label>
          <input type="range" min="0" max="100" step="5" value={form.porcentaje_avance}
            onChange={(e) => setForm((f) => ({ ...f, porcentaje_avance: parseInt(e.target.value) }))}
            style={{ width: '100%', accentColor: '#1e3a8a' }}
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#94a3b8', marginTop: 2 }}>
            <span>0%</span><span>50%</span><span>100%</span>
          </div>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label style={estiloLabel}>Descripción del avance</label>
          <textarea style={{ ...estiloInput, height: 70, resize: 'vertical' }} value={form.descripcion_avance}
            onChange={(e) => setForm((f) => ({ ...f, descripcion_avance: e.target.value }))}
            placeholder="Describir qué se ha hecho hasta ahora..." />
        </div>
        {form.estado === 'implementado' && (
          <div style={{ marginBottom: 12 }}>
            <label style={estiloLabel}>Fecha de implementación real</label>
            <input type="date" style={estiloInput} value={form.fecha_implementacion}
              onChange={(e) => setForm((f) => ({ ...f, fecha_implementacion: e.target.value }))} />
          </div>
        )}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onCerrar} style={{ padding: '9px 18px', borderRadius: 8, border: '1px solid #e2e8f0', background: '#fff', color: '#64748b', fontSize: 13, cursor: 'pointer' }}>Cancelar</button>
          <button onClick={guardar} style={{ padding: '9px 18px', borderRadius: 8, border: 'none', background: '#1e3a8a', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>Guardar</button>
        </div>
      </div>
    </div>
  );
}

export default function SeguimientoAcuerdos() {
  const [acuerdos, setAcuerdos] = useState([]);
  const [resumen, setResumen] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [modalAcuerdo, setModalAcuerdo] = useState(null);
  const [filtros, setFiltros] = useState({ estado: '', responsable: '', prioridad: '', acta: '' });

  const cargar = async () => {
    const [resAc, resRe] = await Promise.all([
      fetch('/api/cphs/acuerdos').then((r) => r.json()),
      fetch('/api/cphs/acuerdos/resumen').then((r) => r.json()),
    ]);
    setAcuerdos(resAc);
    setResumen(resRe);
    setCargando(false);
  };
  useEffect(() => { cargar(); }, []);

  const filtrados = acuerdos.filter((a) =>
    (!filtros.estado || a.estado === filtros.estado) &&
    (!filtros.prioridad || a.prioridad === filtros.prioridad) &&
    (!filtros.acta || String(a.numero_acta) === filtros.acta) &&
    (!filtros.responsable || a.responsable.toLowerCase().includes(filtros.responsable.toLowerCase()))
  );

  const responsables = [...new Set(acuerdos.map((a) => a.responsable))].sort();
  const numActas = [...new Set(acuerdos.map((a) => a.numero_acta))].sort((a, b) => b - a);

  if (cargando) return <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>Cargando acuerdos...</div>;

  const pct = (v) => resumen.total > 0 ? Math.round((v / resumen.total) * 100) : 0;

  return (
    <div>
      {/* Resumen ejecutivo */}
      {resumen && (
        <div style={{
          backgroundColor: '#fff', borderRadius: 12, padding: 18, marginBottom: 20,
          border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 12 }}>Resumen ejecutivo de acuerdos</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10 }}>
            {[
              { label: 'Total', valor: resumen.total, color: '#1e3a8a', bg: '#eff6ff' },
              { label: '✅ Implementados', valor: `${resumen.implementados} (${pct(resumen.implementados)}%)`, color: '#16a34a', bg: '#dcfce7' },
              { label: '🔄 En proceso', valor: `${resumen.en_proceso} (${pct(resumen.en_proceso)}%)`, color: '#1e3a8a', bg: '#eff6ff' },
              { label: '❌ Pendientes', valor: `${resumen.pendientes} (${pct(resumen.pendientes)}%)`, color: '#ca8a04', bg: '#fef9c3' },
              { label: '⚠ Vencidos', valor: `${resumen.vencidos} (${pct(resumen.vencidos)}%)`, color: resumen.vencidos > 0 ? '#dc2626' : '#94a3b8', bg: resumen.vencidos > 0 ? '#fef2f2' : '#f8fafc' },
            ].map(({ label, valor, color, bg }) => (
              <div key={label} style={{ backgroundColor: bg, borderRadius: 9, padding: '10px 12px', textAlign: 'center', border: `1px solid ${color}22` }}>
                <div style={{ fontSize: 18, fontWeight: 800, color }}>{valor}</div>
                <div style={{ fontSize: 11, color, fontWeight: 600, marginTop: 2 }}>{label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filtros + exportar */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <select style={{ padding: '7px 12px', borderRadius: 8, border: '1.5px solid #e2e8f0', fontSize: 13 }} value={filtros.estado} onChange={(e) => setFiltros((f) => ({ ...f, estado: e.target.value }))}>
          <option value="">Todos los estados</option>
          <option value="pendiente">Pendiente</option>
          <option value="en_proceso">En proceso</option>
          <option value="implementado">Implementado</option>
          <option value="vencido">Vencido</option>
        </select>
        <select style={{ padding: '7px 12px', borderRadius: 8, border: '1.5px solid #e2e8f0', fontSize: 13 }} value={filtros.prioridad} onChange={(e) => setFiltros((f) => ({ ...f, prioridad: e.target.value }))}>
          <option value="">Todas las prioridades</option>
          <option value="alta">🔴 Alta</option>
          <option value="media">🟡 Media</option>
          <option value="baja">🟢 Baja</option>
        </select>
        <select style={{ padding: '7px 12px', borderRadius: 8, border: '1.5px solid #e2e8f0', fontSize: 13 }} value={filtros.acta} onChange={(e) => setFiltros((f) => ({ ...f, acta: e.target.value }))}>
          <option value="">Todas las actas</option>
          {numActas.map((n) => <option key={n} value={n}>Acta N°{n}</option>)}
        </select>
        <input
          placeholder="Filtrar por responsable..."
          style={{ padding: '7px 12px', borderRadius: 8, border: '1.5px solid #e2e8f0', fontSize: 13, flex: 1, minWidth: 140 }}
          value={filtros.responsable}
          onChange={(e) => setFiltros((f) => ({ ...f, responsable: e.target.value }))}
        />
        <button
          onClick={() => exportarAcuerdosCSV(filtrados)}
          style={{ padding: '7px 16px', borderRadius: 8, border: 'none', backgroundColor: '#16a34a', color: '#fff', fontSize: 12, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' }}
        >
          ⬇ Exportar Excel
        </button>
        <span style={{ fontSize: 12, color: '#94a3b8' }}>{filtrados.length} acuerdos</span>
      </div>

      {/* Tabla */}
      <div style={{ overflowX: 'auto', borderRadius: 10, border: '1px solid #e2e8f0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ backgroundColor: '#1e3a8a' }}>
              {['', 'N°', 'Descripción', 'Responsable', 'Plazo', 'Días', 'Prioridad', 'Estado', 'Avance', 'Acción'].map((h) => (
                <th key={h} style={{ padding: '10px 10px', textAlign: 'left', color: '#fff', fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtrados.map((ac) => {
              const dias = diasHasta(ac.plazo);
              const ec = ESTADO_COLORS[ac.estado] || ESTADO_COLORS.pendiente;
              return (
                <tr key={ac.id} style={{ borderBottom: '1px solid #f1f5f9', backgroundColor: '#fff' }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f8fafc'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#fff'; }}>
                  <td style={{ padding: '10px 8px', textAlign: 'center' }}><Semaforo estado={ac.estado} plazo={ac.plazo} /></td>
                  <td style={{ padding: '10px 8px', fontWeight: 700, color: '#1e3a8a', whiteSpace: 'nowrap', fontSize: 11 }}>
                    A{ac.numero_acuerdo}<br /><span style={{ color: '#94a3b8', fontWeight: 400 }}>Acta {ac.numero_acta}</span>
                  </td>
                  <td style={{ padding: '10px 10px', color: '#1e293b', maxWidth: 240 }}>{ac.descripcion}</td>
                  <td style={{ padding: '10px 10px', color: '#64748b', whiteSpace: 'nowrap' }}>{ac.responsable}</td>
                  <td style={{ padding: '10px 10px', whiteSpace: 'nowrap', color: '#374151' }}>{formatFecha(ac.plazo)}</td>
                  <td style={{ padding: '10px 8px', whiteSpace: 'nowrap', fontWeight: 700, color: dias === null ? '#94a3b8' : dias < 0 ? '#dc2626' : dias <= 7 ? '#ea580c' : '#16a34a' }}>
                    {dias === null ? '—' : dias < 0 ? `+${Math.abs(dias)}d vencido` : dias === 0 ? '¡Hoy!' : `${dias}d`}
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    <span style={{ fontSize: 11, fontWeight: 700, color: PRIO_COLORS[ac.prioridad] }}>
                      {ac.prioridad?.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    <span style={{ padding: '3px 8px', borderRadius: 99, fontSize: 11, fontWeight: 700, backgroundColor: ec.bg, color: ec.color }}>
                      {ESTADO_LABELS[ac.estado]}
                    </span>
                  </td>
                  <td style={{ padding: '10px 8px', minWidth: 80 }}>
                    <div style={{ height: 6, backgroundColor: '#e2e8f0', borderRadius: 99, overflow: 'hidden', marginBottom: 3 }}>
                      <div style={{ height: '100%', width: `${ac.porcentaje_avance}%`, backgroundColor: '#3b82f6', borderRadius: 99 }} />
                    </div>
                    <div style={{ fontSize: 10, color: '#94a3b8', textAlign: 'right' }}>{ac.porcentaje_avance}%</div>
                  </td>
                  <td style={{ padding: '10px 8px' }}>
                    <button
                      onClick={() => setModalAcuerdo(ac)}
                      style={{ padding: '5px 10px', borderRadius: 6, border: '1px solid #bfdbfe', background: '#eff6ff', color: '#1e3a8a', fontSize: 11, fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}
                    >
                      ✏ Actualizar
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalAcuerdo && (
        <ModalActualizarAcuerdo
          acuerdo={modalAcuerdo}
          onGuardar={cargar}
          onCerrar={() => setModalAcuerdo(null)}
        />
      )}
    </div>
  );
}
