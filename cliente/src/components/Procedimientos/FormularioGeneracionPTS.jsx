import { useEffect, useState } from 'react';
import api from '../../utils/api';

const NORMATIVAS = [
  { value: 'DS N°44', label: 'DS N°44 (Prevención Riesgos)' },
  { value: 'Ley 16.744', label: 'Ley 16.744 (Accidentes Trabajo)' },
  { value: 'DS 594', label: 'DS 594 (Higiene Industrial)' },
  { value: 'Ley 20.949 MMC', label: 'Ley 20.949 (Manejo Manual Cargas)' },
  { value: 'Ley 20.096', label: 'Ley 20.096 (Radiación UV)' },
];

export default function FormularioGeneracionPTS({ carpetaSugerida, onGenerar }) {
  const [carpetas, setCarpetas] = useState([]);
  const [form, setForm] = useState({
    carpeta_id: carpetaSugerida || '',
    area: '',
    tarea: '',
    riesgos_asociados: '',
    epp_conocido: '',
    normativas_aplicables: ['DS N°44', 'Ley 16.744', 'DS 594'],
  });

  useEffect(() => {
    api.get('/procedimientos/carpetas').then(({ data }) => {
      setCarpetas(data);
      setForm((f) => ({ ...f, carpeta_id: f.carpeta_id || data[0]?.id || '' }));
    });
  }, []);

  const set = (campo, valor) => setForm((f) => ({ ...f, [campo]: valor }));

  const toggleNormativa = (valor) => {
    setForm((f) => ({
      ...f,
      normativas_aplicables: f.normativas_aplicables.includes(valor)
        ? f.normativas_aplicables.filter((v) => v !== valor)
        : [...f.normativas_aplicables, valor],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.carpeta_id || !form.area.trim() || !form.tarea.trim()) return;
    onGenerar({
      ...form,
      riesgos_asociados: form.riesgos_asociados.split(',').map((s) => s.trim()).filter(Boolean),
      epp_conocido: form.epp_conocido.split(',').map((s) => s.trim()).filter(Boolean),
    });
  };

  const estiloInput = {
    width: '100%', padding: '9px 12px', borderRadius: 8,
    border: '1.5px solid #e2e8f0', fontSize: 14, color: '#1e293b',
    boxSizing: 'border-box', outline: 'none',
  };

  const estiloLabel = {
    display: 'block', fontSize: 12, fontWeight: 700,
    color: '#374151', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.04em',
  };

  const valido = form.carpeta_id && form.area.trim() && form.tarea.trim();

  return (
    <form onSubmit={handleSubmit}>
      <div style={{
        backgroundColor: '#fef9c3', border: '1px solid #fde047',
        borderRadius: 10, padding: '12px 16px', marginBottom: 22,
        fontSize: 13, color: '#854d0e', display: 'flex', gap: 10, alignItems: 'flex-start',
      }}>
        <span style={{ fontSize: 18, flexShrink: 0 }}>☀️</span>
        <div>
          <strong>Contexto: Empresa Retail Calama</strong> — Zona desértica, altitud 2.260 msnm,
          Índice UV extremo (12+). La IA considera automáticamente estas condiciones al redactar el procedimiento.
        </div>
      </div>

      <div style={{
        backgroundColor: '#f8fafc', borderRadius: 12, padding: 20, marginBottom: 18,
        border: '1px solid #e2e8f0',
      }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: '#1e3a8a', margin: '0 0 16px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Datos del procedimiento
        </h3>

        <div style={{ marginBottom: 14 }}>
          <label style={estiloLabel}>Carpeta destino *</label>
          <select
            style={estiloInput}
            value={form.carpeta_id}
            onChange={(e) => set('carpeta_id', Number(e.target.value))}
            required
          >
            <option value="">Seleccione una carpeta...</option>
            {carpetas.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={estiloLabel}>Área / sección *</label>
          <input
            style={estiloInput}
            placeholder="Ej: Bodega, Sala de venta, Andenes de carga"
            value={form.area}
            onChange={(e) => set('area', e.target.value)}
            required
          />
        </div>

        <div>
          <label style={estiloLabel}>Tarea o actividad *</label>
          <input
            style={estiloInput}
            placeholder="Ej: Recepción y almacenamiento de mercadería en racks"
            value={form.tarea}
            onChange={(e) => set('tarea', e.target.value)}
            required
          />
        </div>
      </div>

      <div style={{
        backgroundColor: '#f8fafc', borderRadius: 12, padding: 20, marginBottom: 18,
        border: '1px solid #e2e8f0',
      }}>
        <h3 style={{ fontSize: 13, fontWeight: 700, color: '#1e3a8a', margin: '0 0 16px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          Riesgos y EPP conocidos (opcional)
        </h3>
        <div style={{ marginBottom: 14 }}>
          <label style={estiloLabel}>Riesgos principales</label>
          <input
            style={estiloInput}
            placeholder="Separados por coma. Ej: caída de altura, atrapamiento, golpes por carga"
            value={form.riesgos_asociados}
            onChange={(e) => set('riesgos_asociados', e.target.value)}
          />
        </div>
        <div>
          <label style={estiloLabel}>EPP conocido</label>
          <input
            style={estiloInput}
            placeholder="Separados por coma. Ej: arnés, casco, guantes anticorte"
            value={form.epp_conocido}
            onChange={(e) => set('epp_conocido', e.target.value)}
          />
        </div>
      </div>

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
                }}
              >
                <input
                  type="checkbox"
                  style={{ width: 15, height: 15, accentColor: '#7c3aed', flexShrink: 0 }}
                  checked={activo}
                  onChange={() => toggleNormativa(value)}
                />
                {label}
              </label>
            );
          })}
        </div>
      </div>

      <button
        type="submit"
        disabled={!valido}
        style={{
          width: '100%', padding: '14px 24px',
          background: 'linear-gradient(135deg, #1e3a8a, #3b82f6)',
          color: '#ffffff', border: 'none', borderRadius: 10,
          fontSize: 16, fontWeight: 700, cursor: valido ? 'pointer' : 'not-allowed',
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
          opacity: valido ? 1 : 0.5,
          boxShadow: '0 4px 14px rgba(59, 130, 246, 0.4)',
        }}
      >
        <span style={{ fontSize: 20 }}>✨</span>
        Generar PTS con IA
      </button>
    </form>
  );
}
