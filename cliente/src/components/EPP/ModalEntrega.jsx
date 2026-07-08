import { useState } from 'react';
import axios from 'axios';

const TIPOS_EPP = [
  'Casco de seguridad',
  'Zapatos de seguridad (hombre)',
  'Zapatos de seguridad (mujer)',
  'Guantes de nitrilo',
  'Lentes de seguridad',
  'Protector solar FPS 50+',
  'Lentes UV categoría 3',
  'Chaleco reflectante',
  'Mascarilla desechable KN95',
  'Arnés de seguridad',
  'Tapones auditivos',
  'Faja lumbar',
];

const hoy = () => new Date().toISOString().split('T')[0];

export default function ModalEntrega({ onCerrar, onGuardado }) {
  const [form, setForm] = useState({
    trabajador_nombre: '',
    trabajador_rut: '',
    trabajador_cargo: '',
    epp_tipo: TIPOS_EPP[0],
    talla: '',
    cantidad: 1,
    fecha_entrega: hoy(),
    fecha_proxima_revision: '',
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
    try {
      await axios.post('http://localhost:4000/api/epp/entregas', form);
      onGuardado();
    } catch {
      setError('Error al registrar la entrega.');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 50,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 16,
      }}
      onClick={onCerrar}
    >
      <div
        style={{
          background: '#fff', borderRadius: 12, padding: 28, width: '100%', maxWidth: 520,
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#1e3a8a', marginBottom: 20 }}>
          Registrar entrega de EPP
        </h2>

        <form onSubmit={guardar} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label style={estiloLabel}>
              Nombre trabajador *
              <input name="trabajador_nombre" value={form.trabajador_nombre} onChange={cambiar} required style={estiloInput} />
            </label>
            <label style={estiloLabel}>
              RUT *
              <input name="trabajador_rut" value={form.trabajador_rut} onChange={cambiar} placeholder="12.345.678-9" required style={estiloInput} />
            </label>
          </div>

          <label style={estiloLabel}>
            Cargo
            <input name="trabajador_cargo" value={form.trabajador_cargo} onChange={cambiar} style={estiloInput} />
          </label>

          <label style={estiloLabel}>
            Tipo de EPP *
            <select name="epp_tipo" value={form.epp_tipo} onChange={cambiar} required style={estiloInput}>
              {TIPOS_EPP.map((t) => <option key={t}>{t}</option>)}
            </select>
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label style={estiloLabel}>
              Talla / Especificación
              <input name="talla" value={form.talla} onChange={cambiar} style={estiloInput} />
            </label>
            <label style={estiloLabel}>
              Cantidad
              <input name="cantidad" type="number" min={1} value={form.cantidad} onChange={cambiar} style={estiloInput} />
            </label>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <label style={estiloLabel}>
              Fecha de entrega
              <input name="fecha_entrega" type="date" value={form.fecha_entrega} onChange={cambiar} style={estiloInput} />
            </label>
            <label style={estiloLabel}>
              Próxima revisión
              <input name="fecha_proxima_revision" type="date" value={form.fecha_proxima_revision} onChange={cambiar} style={estiloInput} />
            </label>
          </div>

          {error && <p style={{ color: '#dc2626', fontSize: 13 }}>{error}</p>}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
            <button type="button" onClick={onCerrar} style={estiloBotonSecundario}>
              Cancelar
            </button>
            <button type="submit" disabled={guardando} style={estiloBotonPrimario}>
              {guardando ? 'Guardando...' : 'Registrar entrega'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const estiloLabel = {
  display: 'flex', flexDirection: 'column', gap: 4,
  fontSize: 13, fontWeight: 500, color: '#374151',
};
const estiloInput = {
  padding: '8px 10px', borderRadius: 8, border: '1px solid #d1d5db',
  fontSize: 14, outline: 'none', width: '100%', boxSizing: 'border-box',
};
const estiloBotonPrimario = {
  padding: '9px 20px', borderRadius: 8, border: 'none',
  backgroundColor: '#1e3a8a', color: '#fff', fontWeight: 600,
  fontSize: 14, cursor: 'pointer',
};
const estiloBotonSecundario = {
  padding: '9px 20px', borderRadius: 8, border: '1px solid #d1d5db',
  backgroundColor: '#fff', color: '#374151', fontWeight: 500,
  fontSize: 14, cursor: 'pointer',
};
