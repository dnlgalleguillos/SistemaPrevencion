import { NavLink } from 'react-router-dom';
import {
  ClipboardList,
  AlertTriangle,
  HardHat,
  Heart,
  BookOpen,
  Shield,
  GraduationCap,
  Users,
  Award,
} from 'lucide-react';

const ENLACES = [
  { ruta: '/',              etiqueta: 'Dashboard',       icono: null },
  { ruta: '/inspecciones',  etiqueta: 'Inspecciones',    icono: <ClipboardList size={15} /> },
  { ruta: '/accidentes',    etiqueta: 'Accidentes',      icono: <AlertTriangle size={15} /> },
  { ruta: '/epp',           etiqueta: 'Administrar EPP', icono: <HardHat size={15} /> },
  { ruta: '/minsal',        etiqueta: 'MINSAL',          icono: <Heart size={15} /> },
  { ruta: '/riohs',         etiqueta: 'RIOHS',           icono: <BookOpen size={15} /> },
  { ruta: '/matriz-iper',   etiqueta: 'Matriz IPER',     icono: <Shield size={15} /> },
  { ruta: '/capacitaciones',etiqueta: 'Capacitaciones',  icono: <GraduationCap size={15} /> },
  { ruta: '/cphs',          etiqueta: 'CPHS',            icono: <Users size={15} /> },
  { ruta: '/sgi',           etiqueta: 'SGI',             icono: <Award size={15} /> },
];

function iniciales(nombre) {
  if (!nombre) return '?';
  return nombre.trim()[0].toUpperCase();
}

export default function Navbar({ inspector, oscuro, alternarTema }) {
  const nombreUsuario = inspector || 'Daniel Galleguillos Cruz';

  return (
    <>
      {/* Estilos de hover inyectados una vez */}
      <style>{`
        .nav-btn { transition: background 0.15s ease, color 0.15s ease; }
        .nav-btn:hover { background: rgba(255,255,255,0.15) !important; }
        .nav-btn.nav-activo { background: #ffffff !important; color: #1e3a8a !important; }
        .nav-btn.nav-activo:hover { background: #f0f4ff !important; }
        .btn-luna:hover { transform: scale(1.2); }
      `}</style>

      <header style={{ position: 'sticky', top: 0, zIndex: 40, backgroundColor: '#1e3a8a', boxShadow: '0 2px 8px rgba(0,0,0,0.25)' }}>

        {/* ── FILA 1: marca + usuario ── */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 24px',
          borderBottom: '1px solid rgba(255,255,255,0.15)',
        }}>
          {/* Izquierda: nombre de la app */}
          <div style={{ lineHeight: 1.3 }}>
            <p style={{ fontSize: 20, fontWeight: 700, color: '#ffffff', margin: 0 }}>
              Inspecciones de Seguridad
            </p>
            <p style={{ fontSize: 13, color: '#93c5fd', margin: 0 }}>
              Gestión de Seguridad
            </p>
          </div>

          {/* Derecha: luna + avatar + nombre */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              onClick={alternarTema}
              className="btn-luna"
              title={oscuro ? 'Modo claro' : 'Modo oscuro'}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                fontSize: 20, color: '#fbbf24', marginRight: 8,
                padding: 4, borderRadius: 8, transition: 'transform 0.2s', lineHeight: 1,
              }}
            >
              {oscuro ? '☀️' : '🌙'}
            </button>

            {/* Avatar */}
            <div style={{
              width: 40, height: 40, borderRadius: '50%',
              backgroundColor: '#ffffff', border: '2px solid #93c5fd',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <span style={{ color: '#1e3a8a', fontWeight: 700, fontSize: 16 }}>
                {iniciales(nombreUsuario)}
              </span>
            </div>

            {/* Nombre */}
            <span style={{ fontSize: 14, color: '#ffffff', fontWeight: 500, marginLeft: 2 }}>
              {nombreUsuario}
            </span>
          </div>
        </div>

        {/* ── FILA 2: navegación ── */}
        <nav style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          padding: '6px 24px 10px 24px',
          overflowX: 'auto',
        }}>
          {ENLACES.map((enlace) => (
            <NavLink
              key={enlace.ruta}
              to={enlace.ruta}
              end={enlace.ruta === '/'}
              className={({ isActive }) => `nav-btn${isActive ? ' nav-activo' : ''}`}
              style={{
                display: 'flex', alignItems: 'center', gap: 6,
                padding: '6px 16px', borderRadius: 8,
                fontSize: 14, textDecoration: 'none',
                color: '#ffffff', whiteSpace: 'nowrap',
                fontWeight: 500,
              }}
            >
              {enlace.icono}
              {enlace.etiqueta}
            </NavLink>
          ))}
        </nav>
      </header>
    </>
  );
}
