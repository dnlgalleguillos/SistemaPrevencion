import { useEffect, useState } from 'react';

const CAMPOS = [
  { key: 'mision',            label: 'Misión',              placeholder: 'Propósito fundamental del mall...' },
  { key: 'vision',            label: 'Visión',              placeholder: 'Imagen futura que el mall aspira a lograr...' },
  { key: 'alcance',           label: 'Alcance del SGI',     placeholder: 'Qué actividades, servicios y procesos cubre el SGI...' },
  { key: 'politica_calidad',  label: 'Política de Calidad (ISO 9001)', placeholder: 'Compromiso de la dirección con la calidad...' },
  { key: 'politica_ambiental',label: 'Política Ambiental (ISO 14001)', placeholder: 'Compromiso ambiental: agua, residuos, contaminación...' },
  { key: 'politica_sst',      label: 'Política SST (ISO 45001)',       placeholder: 'Compromiso con la seguridad y salud de los trabajadores...' },
];

export default function ContextoOrganizacional({ inspector }) {
  const [form, setForm] = useState({
    mision: '', vision: '', alcance: '',
    politica_calidad: '', politica_ambiental: '', politica_sst: '',
  });
  const [guardando, setGuardando] = useState(false);
  const [exito, setExito] = useState(false);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    fetch('/api/sgi/contexto')
      .then(r => r.json())
      .then(data => {
        if (data) setForm({
          mision: data.mision || '',
          vision: data.vision || '',
          alcance: data.alcance || '',
          politica_calidad: data.politica_calidad || '',
          politica_ambiental: data.politica_ambiental || '',
          politica_sst: data.politica_sst || '',
        });
      })
      .finally(() => setCargando(false));
  }, []);

  function cambiar(key, valor) {
    setForm(prev => ({ ...prev, [key]: valor }));
  }

  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    try {
      await fetch('/api/sgi/contexto', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, actualizado_por: inspector }),
      });
      setExito(true);
      setTimeout(() => setExito(false), 3000);
    } finally {
      setGuardando(false);
    }
  }

  if (cargando) return <p style={{ color: '#64748b', textAlign: 'center', padding: 32 }}>Cargando contexto...</p>;

  return (
    <div style={{ maxWidth: 820, margin: '0 auto' }}>
      <div style={{ marginBottom: 20 }}>
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>
          Contexto de la Organización — Cláusula 4
        </h3>
        <p style={{ margin: '4px 0 0', fontSize: 12, color: '#64748b' }}>
          Aplica a ISO 9001, 14001 y 45001 · Mall Calama · Común a las 3 normas
        </p>
      </div>

      {/* Tarjeta informativa */}
      <div style={{
        backgroundColor: '#eff6ff', border: '1px solid #bfdbfe',
        borderRadius: 10, padding: '12px 16px', marginBottom: 20, fontSize: 12, color: '#1e40af',
      }}>
        <strong>Cláusula 4.1 y 4.2 — HLS (Estructura de Alto Nivel):</strong> La misión, visión y alcance
        definen el marco del SGI. Las 3 políticas son el compromiso formal de la dirección
        con cada norma. Deben estar documentadas, comunicadas y revisadas anualmente.
      </div>

      <form onSubmit={guardar}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {CAMPOS.map(({ key, label, placeholder }) => (
            <div key={key}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 6 }}>
                {label}
              </label>
              <textarea
                value={form[key]}
                onChange={e => cambiar(key, e.target.value)}
                placeholder={placeholder}
                rows={key.startsWith('politica') ? 4 : 3}
                style={{
                  width: '100%', borderRadius: 8, border: '1.5px solid #e2e8f0',
                  padding: '10px 12px', fontSize: 13, resize: 'vertical',
                  outline: 'none', fontFamily: 'inherit', color: '#1e293b',
                  boxSizing: 'border-box',
                  transition: 'border-color 0.15s',
                }}
                onFocus={e => { e.target.style.borderColor = '#1e3a8a'; }}
                onBlur={e => { e.target.style.borderColor = '#e2e8f0'; }}
              />
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 12, marginTop: 24 }}>
          {exito && (
            <span style={{ fontSize: 13, color: '#16a34a', fontWeight: 600 }}>
              ✓ Contexto guardado correctamente
            </span>
          )}
          <button
            type="submit"
            disabled={guardando}
            style={{
              padding: '10px 24px', borderRadius: 9, border: 'none',
              backgroundColor: guardando ? '#94a3b8' : '#1e3a8a',
              color: '#fff', fontSize: 14, fontWeight: 700, cursor: guardando ? 'not-allowed' : 'pointer',
              boxShadow: '0 2px 8px rgba(30,58,138,0.25)',
            }}
          >
            {guardando ? 'Guardando...' : 'Guardar Contexto SGI'}
          </button>
        </div>
      </form>
    </div>
  );
}
