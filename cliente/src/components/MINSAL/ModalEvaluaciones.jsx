import { useEffect, useState } from 'react';
import axios from 'axios';
import { X, Plus } from 'lucide-react';

const API = 'http://localhost:4000/api/minsal';

const RESULTADO_BADGE = {
  'Apto':     { bg: '#dcfce7', color: '#166534' },
  'Observado':{ bg: '#fef9c3', color: '#854d0e' },
  'No apto':  { bg: '#fee2e2', color: '#991b1b' },
};

const hoy = () => new Date().toISOString().split('T')[0];

function FormNuevaEvaluacion({ protocoloId, onGuardado }) {
  const [form, setForm] = useState({
    trabajador_nombre: '',
    trabajador_rut: '',
    fecha_evaluacion: hoy(),
    resultado: 'Apto',
    observaciones: '',
  });
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  function cambiar(e) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function guardar(e) {
    e.preventDefault();
    if (!form.trabajador_nombre || !form.trabajador_rut) {
      setError('Nombre y RUT son obligatorios.');
      return;
    }
    setGuardando(true);
    setError('');
    try {
      await axios.post(`${API}/evaluaciones`, { ...form, protocolo_id: protocoloId });
      setForm({ trabajador_nombre: '', trabajador_rut: '', fecha_evaluacion: hoy(), resultado: 'Apto', observaciones: '' });
      onGuardado();
    } catch {
      setError('Error al guardar. Intenta nuevamente.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form onSubmit={guardar} style={{ borderTop: '2px dashed #e5e7eb', paddingTop: 20, marginTop: 20 }}>
      <h4 style={{ fontSize: 14, fontWeight: 700, color: '#1e3a8a', marginBottom: 14 }}>
        + Registrar nueva evaluación
      </h4>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
        <label style={lbl}>
          Nombre trabajador *
          <input name="trabajador_nombre" value={form.trabajador_nombre} onChange={cambiar} required style={inp} />
        </label>
        <label style={lbl}>
          RUT *
          <input name="trabajador_rut" value={form.trabajador_rut} onChange={cambiar} placeholder="12.345.678-9" required style={inp} />
        </label>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
        <label style={lbl}>
          Fecha evaluación
          <input name="fecha_evaluacion" type="date" value={form.fecha_evaluacion} onChange={cambiar} style={inp} />
        </label>
        <label style={lbl}>
          Resultado
          <select name="resultado" value={form.resultado} onChange={cambiar} style={inp}>
            <option>Apto</option>
            <option>Observado</option>
            <option>No apto</option>
          </select>
        </label>
      </div>
      <label style={{ ...lbl, marginBottom: 14 }}>
        Observaciones / Derivaciones
        <textarea
          name="observaciones"
          value={form.observaciones}
          onChange={cambiar}
          rows={3}
          style={{ ...inp, resize: 'vertical' }}
        />
      </label>
      {error && <p style={{ color: '#dc2626', fontSize: 13, marginBottom: 10 }}>{error}</p>}
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="submit" disabled={guardando} style={btnPrimario}>
          <Plus size={15} />
          {guardando ? 'Guardando...' : 'Registrar evaluación'}
        </button>
      </div>
    </form>
  );
}

export default function ModalEvaluaciones({ protocolo, onCerrar }) {
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [cargando, setCargando] = useState(true);

  async function cargar() {
    setCargando(true);
    const r = await axios.get(`${API}/evaluaciones?protocolo_id=${protocolo.id}`);
    setEvaluaciones(r.data);
    setCargando(false);
  }

  useEffect(() => { cargar(); }, [protocolo.id]);

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 50,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        padding: '40px 16px', overflowY: 'auto',
      }}
      onClick={onCerrar}
    >
      <div
        style={{
          background: '#fff', borderRadius: 14, width: '100%', maxWidth: 680,
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          maxHeight: '90vh', display: 'flex', flexDirection: 'column',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera modal */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '18px 24px', borderBottom: '1px solid #e5e7eb', flexShrink: 0,
        }}>
          <div>
            <h2 style={{ fontSize: 17, fontWeight: 700, color: '#1e3a8a', margin: 0 }}>
              Evaluaciones — {protocolo.codigo}
            </h2>
            <p style={{ fontSize: 13, color: '#6b7280', margin: '2px 0 0' }}>
              {protocolo.nombre}
            </p>
          </div>
          <button
            onClick={onCerrar}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#6b7280', padding: 4 }}
          >
            <X size={22} />
          </button>
        </div>

        {/* Contenido scrollable */}
        <div style={{ overflowY: 'auto', padding: '20px 24px', flex: 1 }}>
          {/* Tabla de evaluaciones existentes */}
          {cargando ? (
            <p style={{ color: '#6b7280', textAlign: 'center', padding: 24 }}>Cargando...</p>
          ) : evaluaciones.length === 0 ? (
            <p style={{ color: '#9ca3af', textAlign: 'center', padding: 24, fontStyle: 'italic' }}>
              Sin evaluaciones registradas para este protocolo.
            </p>
          ) : (
            <div style={{ overflowX: 'auto', marginBottom: 4 }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ backgroundColor: '#f1f5f9' }}>
                    {['Fecha', 'Trabajador', 'RUT', 'Resultado', 'Observaciones'].map((h) => (
                      <th key={h} style={{ padding: '9px 12px', textAlign: 'left', fontWeight: 600, color: '#374151', whiteSpace: 'nowrap' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {evaluaciones.map((ev, i) => {
                    const badge = RESULTADO_BADGE[ev.resultado] || { bg: '#f1f5f9', color: '#475569' };
                    return (
                      <tr key={ev.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc', borderBottom: '1px solid #e5e7eb' }}>
                        <td style={{ padding: '9px 12px', color: '#6b7280', whiteSpace: 'nowrap' }}>{ev.fecha_evaluacion}</td>
                        <td style={{ padding: '9px 12px', fontWeight: 500, color: '#1e293b' }}>{ev.trabajador_nombre}</td>
                        <td style={{ padding: '9px 12px', color: '#6b7280', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>{ev.trabajador_rut}</td>
                        <td style={{ padding: '9px 12px' }}>
                          <span style={{
                            backgroundColor: badge.bg, color: badge.color,
                            padding: '3px 10px', borderRadius: 20,
                            fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap',
                          }}>
                            {ev.resultado}
                          </span>
                        </td>
                        <td style={{ padding: '9px 12px', color: '#4b5563', fontSize: 12, maxWidth: 220 }}>
                          {ev.observaciones || '—'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Formulario nueva evaluación */}
          <FormNuevaEvaluacion protocoloId={protocolo.id} onGuardado={cargar} />
        </div>
      </div>
    </div>
  );
}

const lbl = { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 0 };
const inp = { padding: '8px 10px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: 14, width: '100%', boxSizing: 'border-box' };
const btnPrimario = {
  display: 'flex', alignItems: 'center', gap: 8,
  padding: '9px 20px', borderRadius: 8, border: 'none',
  backgroundColor: '#1e3a8a', color: '#fff', fontWeight: 600,
  fontSize: 14, cursor: 'pointer',
};
