import { useState } from 'react';

const ROL_LABELS = { presidente: 'Presidente', secretario: 'Secretario/a', titular: 'Integrante Titular', suplente: 'Integrante Suplente' };

export default function ModalIntegrante({ integrante, onGuardar, onCerrar }) {
  const [form, setForm] = useState({
    nombre: integrante?.nombre || '',
    rut: integrante?.rut || '',
    cargo_empresa: integrante?.cargo_empresa || '',
    rol_cphs: integrante?.rol_cphs || 'titular',
    tipo: integrante?.tipo || 'empresa',
    es_titular: integrante?.es_titular ?? true,
    fecha_inicio: integrante?.fecha_inicio || new Date().toISOString().slice(0, 10),
    fecha_termino: integrante?.fecha_termino || '',
    activo: integrante?.activo ?? true,
  });
  const [guardando, setGuardando] = useState(false);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const calcularTermino = (inicio) => {
    if (!inicio) return '';
    const d = new Date(inicio);
    d.setFullYear(d.getFullYear() + 2);
    return d.toISOString().slice(0, 10);
  };

  const handleInicio = (v) => {
    set('fecha_inicio', v);
    set('fecha_termino', calcularTermino(v));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGuardando(true);
    await onGuardar(form);
    setGuardando(false);
  };

  const estiloInput = {
    width: '100%', padding: '8px 12px', borderRadius: 8,
    border: '1.5px solid #e2e8f0', fontSize: 14, boxSizing: 'border-box',
  };
  const estiloLabel = { display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 4 };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      backgroundColor: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
    }}>
      <div style={{
        backgroundColor: '#fff', borderRadius: 14, padding: 24,
        width: '100%', maxWidth: 540, maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: 16, fontWeight: 800, color: '#1e293b', margin: 0 }}>
            {integrante ? 'Editar integrante' : 'Agregar integrante CPHS'}
          </h2>
          <button onClick={onCerrar} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8' }}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
            <div style={{ gridColumn: '1/-1' }}>
              <label style={estiloLabel}>Nombre completo *</label>
              <input style={estiloInput} value={form.nombre} onChange={(e) => set('nombre', e.target.value)} required />
            </div>
            <div>
              <label style={estiloLabel}>RUT *</label>
              <input style={estiloInput} placeholder="12.345.678-9" value={form.rut} onChange={(e) => set('rut', e.target.value)} required />
            </div>
            <div>
              <label style={estiloLabel}>Cargo en la empresa *</label>
              <input style={estiloInput} value={form.cargo_empresa} onChange={(e) => set('cargo_empresa', e.target.value)} required />
            </div>
            <div>
              <label style={estiloLabel}>Tipo de representación *</label>
              <select style={estiloInput} value={form.tipo} onChange={(e) => set('tipo', e.target.value)}>
                <option value="empresa">🏢 Representante Empresa</option>
                <option value="trabajador">👷 Representante Trabajadores</option>
              </select>
            </div>
            <div>
              <label style={estiloLabel}>Rol en el CPHS *</label>
              <select style={estiloInput} value={form.rol_cphs} onChange={(e) => {
                set('rol_cphs', e.target.value);
                set('es_titular', e.target.value !== 'suplente');
              }}>
                <option value="presidente">Presidente</option>
                <option value="secretario">Secretario/a</option>
                <option value="titular">Integrante Titular</option>
                <option value="suplente">Integrante Suplente</option>
              </select>
            </div>
            <div>
              <label style={estiloLabel}>Fecha inicio mandato *</label>
              <input type="date" style={estiloInput} value={form.fecha_inicio} onChange={(e) => handleInicio(e.target.value)} required />
            </div>
            <div>
              <label style={estiloLabel}>Fecha término mandato</label>
              <input type="date" style={{ ...estiloInput, backgroundColor: '#f8fafc' }} value={form.fecha_termino}
                onChange={(e) => set('fecha_termino', e.target.value)} />
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>Duración: 2 años (automático)</div>
            </div>
          </div>

          {integrante && (
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: 13, color: '#374151' }}>
                <input type="checkbox" checked={form.activo} onChange={(e) => set('activo', e.target.checked)} style={{ width: 16, height: 16, accentColor: '#1e3a8a' }} />
                Integrante activo/a
              </label>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" onClick={onCerrar} style={{ padding: '9px 20px', borderRadius: 8, border: '1px solid #e2e8f0', background: '#fff', color: '#64748b', fontSize: 13, cursor: 'pointer' }}>
              Cancelar
            </button>
            <button type="submit" disabled={guardando} style={{ padding: '9px 20px', borderRadius: 8, border: 'none', background: '#1e3a8a', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
              {guardando ? '...' : integrante ? 'Guardar cambios' : 'Agregar integrante'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
