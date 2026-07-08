import { useState } from 'react';

const CONDICIONES = [
  { value: 'exterior_uv', label: 'Trabajo en exterior (UV Calama)' },
  { value: 'manejo_carga', label: 'Manejo manual de cargas' },
  { value: 'equipos_motorizados', label: 'Equipos motorizados' },
  { value: 'atencion_publico', label: 'Atención al público' },
  { value: 'movimientos_repetitivos', label: 'Movimientos repetitivos' },
  { value: 'ruido', label: 'Exposición a ruido' },
  { value: 'calor_extremo', label: 'Calor extremo' },
  { value: 'trabajo_altura', label: 'Trabajo en altura' },
];

const NORMATIVAS = [
  { value: 'DS N°44', label: 'DS N°44 (Prevención Riesgos)' },
  { value: 'Ley 16.744', label: 'Ley 16.744 (Accidentes Trabajo)' },
  { value: 'DS 594', label: 'DS 594 (Higiene Industrial)' },
  { value: 'Ley 20.949 MMC', label: 'Ley 20.949 (Manejo Manual Cargas)' },
  { value: 'Protocolo TMERT-EESS MINSAL', label: 'Protocolo TMERT-EESS' },
  { value: 'Ley 21.643 Karin', label: 'Ley Karin 21.643' },
  { value: 'Ley 20.096', label: 'Ley 20.096 (Radiación UV)' },
  { value: 'Protocolo CEAL-SM MINSAL', label: 'Protocolo CEAL-SM' },
];

export default function FormularioGeneracion({ onGenerar }) {
  const [form, setForm] = useState({
    area: '',
    cargo: '',
    actividad: '',
    hombres: 0,
    mujeres: 0,
    embarazadas: 0,
    condiciones_especiales: [],
    normativas_aplicables: ['DS N°44', 'Ley 16.744', 'DS 594'],
  });

  const set = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));

  const toggleLista = (campo, valor) => {
    setForm((f) => {
      const lista = f[campo];
      return {
        ...f,
        [campo]: lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor],
      };
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.area.trim() || !form.cargo.trim() || !form.actividad.trim()) return;
    onGenerar(form);
  };

  const estiloInput = {
    width: '100%', padding: '9px 12px', borderRadius: 8,
    border: '1.5px solid #e2e8f0', fontSize: 14, color: '#1e293b',
    boxSizing: 'border-box', outline: 'none',
    transition: 'border-color 0.15s ease',
  };

  const estiloLabel = {
    display: 'block', fontSize: 12, fontWeight: 700,
    color: '#374151', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.04em',
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Banner Calama */}
      <div style={{
        backgroundColor: '#fef9c3', border: '1px solid #fde047',
        borderRadius: 10, padding: '12px 16px', marginBottom: 22,
        fontSize: 13, color: '#854d0e', display: 'flex', gap: 10, alignItems: 'flex-start',
      }}>
        <span style={{ fontSize: 18, flexShrink: 0 }}>☀️</span>
        <div>
          <strong>Contexto: Empresa Retail Calama</strong> — Zona desértica, altitud 2.260 msnm,
          Índice UV extremo (12+). La IA considera automáticamente estas condiciones al generar la matriz.
        </div>
      </div>

      {/* Puesto de trabajo */}
      <div style={{
        backgroundColor: '#f8fafc', borderRadius: 12, padding: 20, marginBottom: 18,
        border: '1px solid #e2e8f0',
      }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: '#1e3a8a', marginBottom: 16, margin: '0 0 16px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Puesto de trabajo
        </h3>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
          <div>
            <label style={estiloLabel}>Área / Sección *</label>
            <input
              style={estiloInput}
              placeholder="Ej: Bodega, Cajas, Sala de venta"
              value={form.area}
              onChange={(e) => set('area', e.target.value)}
              required
              onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; }}
              onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; }}
            />
          </div>
          <div>
            <label style={estiloLabel}>Cargo / Puesto *</label>
            <input
              style={estiloInput}
              placeholder="Ej: Bodeguero/a, Cajero/a, Vendedor/a"
              value={form.cargo}
              onChange={(e) => set('cargo', e.target.value)}
              required
              onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; }}
              onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; }}
            />
          </div>
        </div>

        <div>
          <label style={estiloLabel}>Actividad principal *</label>
          <input
            style={estiloInput}
            placeholder="Ej: Recepción y almacenamiento de mercadería"
            value={form.actividad}
            onChange={(e) => set('actividad', e.target.value)}
            required
            onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; }}
            onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; }}
          />
        </div>
      </div>

      {/* Dotación */}
      <div style={{
        backgroundColor: '#f8fafc', borderRadius: 12, padding: 20, marginBottom: 18,
        border: '1px solid #e2e8f0',
      }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: '#1e3a8a', margin: '0 0 16px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Dotación expuesta
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
          {[
            { campo: 'hombres', label: 'Hombres', emoji: '👨' },
            { campo: 'mujeres', label: 'Mujeres', emoji: '👩' },
            { campo: 'embarazadas', label: 'Embarazadas', emoji: '🤰' },
          ].map(({ campo, label, emoji }) => (
            <div key={campo}>
              <label style={estiloLabel}>{emoji} {label}</label>
              <input
                type="number" min="0" max="999"
                style={{ ...estiloInput, textAlign: 'center' }}
                value={form[campo]}
                onChange={(e) => set(campo, parseInt(e.target.value) || 0)}
                onFocus={(e) => { e.target.style.borderColor = '#3b82f6'; }}
                onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; }}
              />
            </div>
          ))}
        </div>
        <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 10, margin: '10px 0 0 0' }}>
          El DS N°44 obliga a analizar con perspectiva de género. Si hay mujeres o embarazadas,
          la IA generará controles diferenciados automáticamente.
        </p>
      </div>

      {/* Condiciones especiales */}
      <div style={{
        backgroundColor: '#f8fafc', borderRadius: 12, padding: 20, marginBottom: 18,
        border: '1px solid #e2e8f0',
      }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: '#1e3a8a', margin: '0 0 14px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Condiciones especiales del puesto
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {CONDICIONES.map(({ value, label }) => {
            const activo = form.condiciones_especiales.includes(value);
            return (
              <label
                key={value}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer',
                  padding: '8px 12px', borderRadius: 8,
                  border: `1.5px solid ${activo ? '#3b82f6' : '#e2e8f0'}`,
                  backgroundColor: activo ? '#eff6ff' : '#ffffff',
                  fontSize: 13, color: activo ? '#1d4ed8' : '#4b5563',
                  fontWeight: activo ? 600 : 400,
                  transition: 'all 0.12s ease',
                }}
              >
                <input
                  type="checkbox"
                  style={{ width: 15, height: 15, accentColor: '#3b82f6', flexShrink: 0 }}
                  checked={activo}
                  onChange={() => toggleLista('condiciones_especiales', value)}
                />
                {label}
              </label>
            );
          })}
        </div>
      </div>

      {/* Normativas */}
      <div style={{
        backgroundColor: '#f8fafc', borderRadius: 12, padding: 20, marginBottom: 24,
        border: '1px solid #e2e8f0',
      }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: '#1e3a8a', margin: '0 0 14px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Normativa aplicable
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          {NORMATIVAS.map(({ value, label }) => {
            const activo = form.normativas_aplicables.includes(value);
            return (
              <label
                key={value}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer',
                  padding: '7px 12px', borderRadius: 8,
                  border: `1.5px solid ${activo ? '#7c3aed' : '#e2e8f0'}`,
                  backgroundColor: activo ? '#f5f3ff' : '#ffffff',
                  fontSize: 13, color: activo ? '#5b21b6' : '#4b5563',
                  fontWeight: activo ? 600 : 400,
                  transition: 'all 0.12s ease',
                }}
              >
                <input
                  type="checkbox"
                  style={{ width: 15, height: 15, accentColor: '#7c3aed', flexShrink: 0 }}
                  checked={activo}
                  onChange={() => toggleLista('normativas_aplicables', value)}
                />
                {label}
              </label>
            );
          })}
        </div>
      </div>

      <button
        type="submit"
        disabled={!form.area.trim() || !form.cargo.trim() || !form.actividad.trim()}
        style={{
          width: '100%', padding: '14px 24px',
          background: 'linear-gradient(135deg, #1e3a8a, #3b82f6)',
          color: '#ffffff', border: 'none', borderRadius: 10,
          fontSize: 16, fontWeight: 700, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          opacity: (!form.area.trim() || !form.cargo.trim() || !form.actividad.trim()) ? 0.5 : 1,
          transition: 'opacity 0.15s ease, transform 0.1s ease',
          boxShadow: '0 4px 14px rgba(59, 130, 246, 0.4)',
        }}
        onMouseEnter={(e) => { if (!e.currentTarget.disabled) e.currentTarget.style.transform = 'translateY(-1px)'; }}
        onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; }}
      >
        <span style={{ fontSize: 20 }}>✨</span>
        Generar Matriz IPER con IA
      </button>
    </form>
  );
}
