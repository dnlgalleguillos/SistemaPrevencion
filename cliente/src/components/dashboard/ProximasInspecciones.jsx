// ============================================================
// Próximas inspecciones programadas — ventana fija de 30 días
// Componente autónomo: obtiene sus propios datos.
// ============================================================
import { useState, useEffect } from 'react';
import Tarjeta from '../comunes/Tarjeta';
import { formatFecha } from '../../utils/fechas';
import { TIPOS_INSPECCION_ETIQUETA } from '../../utils/tipos';

const DIAS = 30;
const LIMITE = 10;

export default function ProximasInspecciones() {
  const [inspecciones, setInsp]   = useState([]);
  const [cargando, setCargando]   = useState(true);

  useEffect(() => {
    setCargando(true);
    fetch(`/api/inspecciones/proximas?dias=${DIAS}`)
      .then((r) => r.json())
      .then((d) => { setInsp(d); setCargando(false); })
      .catch(() => setCargando(false));
  }, []);

  return (
    <Tarjeta
      titulo={`Próximas inspecciones programadas (${DIAS} días)`}
      className="flex h-full flex-col"
    >
      {cargando ? (
        <p style={{ padding: '12px 0', textAlign: 'center', fontSize: 13, color: '#94a3b8' }}>
          Cargando...
        </p>
      ) : inspecciones.length === 0 ? (
        <p style={{ padding: '16px 0', textAlign: 'center', fontSize: 13, color: '#22c55e', fontWeight: 600 }}>
          ✓ Sin inspecciones pendientes en los próximos {DIAS} días
        </p>
      ) : (
        <ul style={{ flex: 1, overflowY: 'auto', listStyle: 'none', margin: 0, padding: 0 }}>
          {inspecciones.map((insp, idx) => (
            <li
              key={insp.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 8px',
                borderBottom: idx < inspecciones.length - 1 ? '1px solid #f1f5f9' : 'none',
                borderRadius: 6,
                transition: 'background 0.12s',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f8fafc'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
            >
              {/* Línea izquierda azul */}
              <div style={{
                width: 3,
                alignSelf: 'stretch',
                minHeight: 36,
                borderRadius: 2,
                backgroundColor: '#1e3a8a',
                flexShrink: 0,
              }} />

              {/* Texto izquierdo */}
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{
                  margin: 0, fontSize: 13, fontWeight: 700, color: '#1e293b',
                  overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                }}>
                  {insp.sector}
                </p>
                <p style={{ margin: '2px 0 0', fontSize: 11, color: '#94a3b8' }}>
                  {TIPOS_INSPECCION_ETIQUETA[insp.tipo] || insp.tipo} · {insp.inspector_nombre}
                </p>
              </div>

              {/* Fecha y hora derechas */}
              <div style={{ flexShrink: 0, textAlign: 'right' }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#1e3a8a' }}>
                  {formatFecha(insp.fecha)}
                </p>
                <p style={{ margin: '2px 0 0', fontSize: 11, color: '#94a3b8' }}>
                  {insp.hora}
                </p>
              </div>
            </li>
          ))}

          {/* Mensaje si hay menos del límite */}
          {inspecciones.length < LIMITE && (
            <li style={{
              padding: '10px 8px',
              textAlign: 'center',
              fontSize: 12,
              color: '#94a3b8',
              fontStyle: 'italic',
            }}>
              No hay más inspecciones programadas en este período
            </li>
          )}
        </ul>
      )}
    </Tarjeta>
  );
}
