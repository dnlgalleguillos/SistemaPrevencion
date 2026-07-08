import { useNavigate } from 'react-router-dom';

const ACCIONES = [
  { label: '+ Nueva inspección',    ruta: '/inspecciones/nueva',      color: '#1e3a8a' },
  { label: '+ Registrar accidente', ruta: '/accidentes',              color: '#b91c1c' },
  { label: '+ Nueva capacitación',  ruta: '/capacitaciones',          color: '#15803d' },
  { label: '⚠ Cerrar hallazgos',   ruta: '/inspecciones',            color: '#b45309', tab: 3 },
  { label: '📋 Ver plan anual',     ruta: '/capacitaciones',          color: '#6d28d9', tab: 2 },
];

export default function AccesosRapidos() {
  const navigate = useNavigate();

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
      {ACCIONES.map(({ label, ruta, color, tab }) => (
        <button
          key={label}
          onClick={() => navigate(ruta, tab != null ? { state: { tab } } : undefined)}
          style={{
            padding: '6px 14px',
            borderRadius: 20,
            border: `1.5px solid ${color}`,
            backgroundColor: 'transparent',
            color,
            fontSize: 12,
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'all 0.15s',
            whiteSpace: 'nowrap',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = color; e.currentTarget.style.color = '#fff'; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = color; }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
