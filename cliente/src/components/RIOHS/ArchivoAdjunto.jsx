import { useState } from 'react';
import HistorialVersiones from './HistorialVersiones';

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

function formatFecha(dt) {
  if (!dt) return '';
  return new Date(dt).toLocaleDateString('es-CL', { month: 'short', year: 'numeric' });
}

function formatFechaVigencia(fecha) {
  if (!fecha) return null;
  const [y, m, d] = fecha.split('-');
  return `${d}/${m}/${y}`;
}

export default function ArchivoAdjunto({
  archivo,
  apiEndpoint,
  historialEndpoint,
  nombre,
  onEliminado,
  onActualizarArchivo,
  compacto = false,
}) {
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [historialAbierto, setHistorialAbierto] = useState(false);

  const handleEliminar = async () => {
    setEliminando(true);
    try {
      await fetch(`${apiEndpoint}/archivo/${archivo.archivo_id}`, { method: 'DELETE' });
      onEliminado();
    } catch (e) {
      console.error('Error eliminando archivo', e);
    } finally {
      setEliminando(false);
      setConfirmarEliminar(false);
    }
  };

  if (compacto) {
    // Versión compacta para DocumentoSST
    return (
      <>
        <div style={{
          backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0',
          borderRadius: 8, padding: '8px 12px', marginTop: 4,
          display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap',
        }}>
          <span style={{ fontSize: 16 }}>{iconoPorTipo(archivo.tipo_mime)}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 12, color: '#1e293b', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {archivo.nombre_original}
            </div>
            <div style={{ fontSize: 11, color: '#64748b' }}>
              {formatBytes(archivo.tamaño_bytes)}
              {archivo.archivo_version && ` · ${archivo.archivo_version}`}
              {archivo.archivo_created_at && ` · ${formatFecha(archivo.archivo_created_at)}`}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
            <a
              href={archivo.archivo_url} target="_blank" rel="noopener noreferrer"
              title="Ver" style={estiloBotonCompacto}
            >👁</a>
            <a
              href={archivo.archivo_url} download={archivo.nombre_original}
              title="Descargar" style={estiloBotonCompacto}
            >⬇</a>
            <button
              onClick={() => setConfirmarEliminar(true)}
              title="Eliminar" style={{ ...estiloBotonCompacto, cursor: 'pointer', border: 'none', backgroundColor: '#fff5f5', color: '#ef4444' }}
            >🗑</button>
            <button
              onClick={onActualizarArchivo}
              title="Actualizar" style={{ ...estiloBotonCompacto, cursor: 'pointer', border: 'none', backgroundColor: '#eff6ff', color: '#3b82f6' }}
            >📎</button>
          </div>
        </div>

        {confirmarEliminar && <ModalConfirmarEliminar
          onCancelar={() => setConfirmarEliminar(false)}
          onConfirmar={handleEliminar}
          eliminando={eliminando}
        />}
      </>
    );
  }

  // Versión completa para ItemRIOHS
  return (
    <>
      <div style={{
        backgroundColor: '#f8fafc', border: '1px solid #e2e8f0',
        borderRadius: 10, padding: '14px 16px', marginTop: 12,
      }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', marginBottom: 8 }}>
          📎 Archivo adjunto:
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span style={{ fontSize: 24 }}>{iconoPorTipo(archivo.tipo_mime)}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {archivo.nombre_original}
            </div>
            <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
              {archivo.archivo_version && <span>{archivo.archivo_version} · </span>}
              {formatFecha(archivo.archivo_created_at)}
              {archivo.fecha_vigencia_archivo && <span> · Vigente hasta: {formatFechaVigencia(archivo.fecha_vigencia_archivo)}</span>}
            </div>
            <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 1 }}>
              {formatBytes(archivo.tamaño_bytes)}
            </div>
          </div>
        </div>

        {/* Botones de acción */}
        <div style={{ display: 'flex', gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
          <a
            href={archivo.archivo_url}
            target="_blank"
            rel="noopener noreferrer"
            style={estiloBtnAccion('#3b82f6', '#eff6ff')}
          >
            👁 Ver
          </a>
          <a
            href={archivo.archivo_url}
            download={archivo.nombre_original}
            style={estiloBtnAccion('#0ea5e9', '#f0f9ff')}
          >
            ⬇ Descargar
          </a>
          <button
            onClick={() => setHistorialAbierto(true)}
            style={{ ...estiloBtnAccion('#6366f1', '#eef2ff'), border: '1px solid #c7d2fe', background: '#eef2ff', cursor: 'pointer' }}
          >
            📋 Ver historial
          </button>
          <button
            onClick={() => setConfirmarEliminar(true)}
            style={{ ...estiloBtnAccion('#ef4444', '#fff5f5'), border: '1px solid #fecaca', background: '#fff5f5', cursor: 'pointer' }}
          >
            🗑 Eliminar
          </button>
        </div>

        {/* Botón actualizar versión */}
        <button
          onClick={onActualizarArchivo}
          style={{
            marginTop: 10, width: '100%',
            padding: '7px 14px', borderRadius: 8,
            border: '1.5px solid #3b82f6', backgroundColor: 'transparent',
            color: '#3b82f6', fontSize: 13, fontWeight: 600, cursor: 'pointer',
          }}
        >
          📎 Actualizar archivo
        </button>
      </div>

      {/* Modal de confirmación de eliminación */}
      {confirmarEliminar && (
        <ModalConfirmarEliminar
          onCancelar={() => setConfirmarEliminar(false)}
          onConfirmar={handleEliminar}
          eliminando={eliminando}
        />
      )}

      {/* Drawer de historial */}
      {historialAbierto && (
        <HistorialVersiones
          historialEndpoint={historialEndpoint}
          nombre={nombre}
          onCerrar={() => setHistorialAbierto(false)}
        />
      )}
    </>
  );
}

function ModalConfirmarEliminar({ onCancelar, onConfirmar, eliminando }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 80,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
    }}>
      <div style={{
        backgroundColor: '#ffffff', borderRadius: 14, padding: 28,
        maxWidth: 380, width: '100%', textAlign: 'center',
        boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
      }}>
        <div style={{ fontSize: 36, marginBottom: 12 }}>🗑️</div>
        <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>
          Eliminar documento
        </h3>
        <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24, lineHeight: 1.6 }}>
          ¿Seguro que deseas eliminar este documento? Esta acción no se puede deshacer.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
          <button
            onClick={onCancelar}
            disabled={eliminando}
            style={{
              padding: '9px 24px', borderRadius: 8, border: '1.5px solid #e2e8f0',
              background: '#f8fafc', color: '#64748b', fontWeight: 600, fontSize: 14, cursor: 'pointer',
            }}
          >
            Cancelar
          </button>
          <button
            onClick={onConfirmar}
            disabled={eliminando}
            style={{
              padding: '9px 24px', borderRadius: 8, border: 'none',
              backgroundColor: '#ef4444', color: '#ffffff',
              fontWeight: 700, fontSize: 14, cursor: eliminando ? 'not-allowed' : 'pointer',
            }}
          >
            {eliminando ? 'Eliminando...' : 'Eliminar'}
          </button>
        </div>
      </div>
    </div>
  );
}

const estiloBtnAccion = (color, bg) => ({
  display: 'inline-flex', alignItems: 'center', gap: 4,
  padding: '5px 12px', borderRadius: 6,
  border: `1px solid ${color}30`,
  backgroundColor: bg,
  color, fontSize: 12, fontWeight: 600,
  textDecoration: 'none', cursor: 'pointer',
});

const estiloBotonCompacto = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  width: 28, height: 28, borderRadius: 6,
  border: '1px solid #e2e8f0', backgroundColor: '#f8fafc',
  fontSize: 13, textDecoration: 'none',
};
