import { useEffect, useState } from 'react';

function iconoPorTipo(mimetype) {
  if (!mimetype) return '📎';
  if (mimetype === 'application/pdf') return '📄';
  if (mimetype.includes('word')) return '📝';
  if (mimetype.includes('excel') || mimetype.includes('spreadsheet')) return '📊';
  return '📎';
}

function formatBytes(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatFechaHora(dt) {
  if (!dt) return '';
  const d = new Date(dt);
  return d.toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function HistorialVersiones({ historialEndpoint, nombre, onCerrar }) {
  const [historial, setHistorial] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    fetch(historialEndpoint)
      .then((r) => r.json())
      .then(setHistorial)
      .catch(console.error)
      .finally(() => setCargando(false));
  }, [historialEndpoint]);

  return (
    <>
      {/* Overlay */}
      <div
        onClick={onCerrar}
        style={{
          position: 'fixed', inset: 0, zIndex: 70,
          backgroundColor: 'rgba(0,0,0,0.4)',
        }}
      />

      {/* Drawer desde la derecha */}
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0,
        width: '100%', maxWidth: 400, zIndex: 71,
        backgroundColor: '#ffffff',
        boxShadow: '-4px 0 24px rgba(0,0,0,0.15)',
        display: 'flex', flexDirection: 'column',
      }}>
        {/* Cabecera */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #e2e8f0',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexShrink: 0,
        }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 700, color: '#1e3a8a', margin: 0 }}>
              📋 Historial de versiones
            </h3>
            <p style={{ fontSize: 12, color: '#64748b', margin: '3px 0 0' }}>{nombre}</p>
          </div>
          <button
            onClick={onCerrar}
            style={{
              background: 'none', border: 'none', fontSize: 20,
              cursor: 'pointer', color: '#94a3b8',
            }}
          >
            ✕
          </button>
        </div>

        {/* Contenido */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 24px' }}>
          {cargando && (
            <p style={{ color: '#94a3b8', fontSize: 13 }}>Cargando historial...</p>
          )}
          {!cargando && historial.length === 0 && (
            <p style={{ color: '#94a3b8', fontSize: 13 }}>Sin versiones anteriores.</p>
          )}
          {historial.map((a, idx) => (
            <div key={a.id} style={{
              padding: '14px 0',
              borderBottom: idx < historial.length - 1 ? '1px solid #f1f5f9' : 'none',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                <span style={{ fontSize: 20 }}>{iconoPorTipo(a.tipo_mime)}</span>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {a.version && (
                      <span style={{
                        fontSize: 11, fontWeight: 700, color: '#1e3a8a',
                        backgroundColor: '#eff6ff', padding: '2px 8px', borderRadius: 99,
                      }}>
                        {a.version}
                      </span>
                    )}
                    {a.es_actual === 1 && (
                      <span style={{
                        fontSize: 11, fontWeight: 700, color: '#166534',
                        backgroundColor: '#dcfce7', padding: '2px 8px', borderRadius: 99,
                      }}>
                        actual
                      </span>
                    )}
                    <span style={{ fontSize: 12, color: '#94a3b8' }}>
                      {formatFechaHora(a.created_at)}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: '#475569', marginTop: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {a.nombre_original}
                  </div>
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 1 }}>
                    {formatBytes(a.tamaño_bytes)} · Subido por {a.subido_por}
                  </div>
                </div>
              </div>
              <a
                href={a.url}
                target="_blank"
                rel="noopener noreferrer"
                download={a.nombre_original}
                style={{
                  display: 'inline-block', marginLeft: 30,
                  fontSize: 12, color: '#3b82f6', fontWeight: 600,
                  textDecoration: 'none', padding: '4px 12px',
                  border: '1px solid #bfdbfe', borderRadius: 6,
                }}
              >
                ⬇ Descargar
              </a>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
