import { useState } from 'react';
import ModalSubirArchivo from './ModalSubirArchivo';
import ArchivoAdjunto from './ArchivoAdjunto';

function formatFecha(fecha) {
  if (!fecha) return '';
  const [y, m, d] = fecha.split('-');
  return `${d}/${m}/${y}`;
}

export default function DocumentoSST({ doc, color, onActualizar, onRecargar }) {
  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState({
    fecha_version: doc.fecha_version || '',
    url_referencia: doc.url_referencia || '',
    observaciones: doc.observaciones || '',
  });
  const [guardando, setGuardando] = useState(false);
  const [modalSubir, setModalSubir] = useState(false);

  const tieneArchivo = Boolean(doc.archivo_id);
  const apiEndpoint = `/api/sst/documentos/${doc.id}`;

  const handleToggle = async () => {
    await onActualizar(doc.id, { ...doc, disponible: !doc.disponible });
  };

  const guardar = async () => {
    setGuardando(true);
    await onActualizar(doc.id, { ...doc, ...form });
    setGuardando(false);
    setEditando(false);
  };

  const handleArchivoSubido = () => {
    onRecargar();
  };

  return (
    <div style={{
      borderBottom: '1px solid #f1f5f9',
      padding: '10px 0',
      backgroundColor: tieneArchivo ? '#f0fdf4' : '#ffffff',
      borderRadius: tieneArchivo ? 8 : 0,
      border: tieneArchivo ? '1px solid #bbf7d0' : 'none',
      marginBottom: tieneArchivo ? 6 : 0,
      paddingLeft: tieneArchivo ? 10 : 0,
      paddingRight: tieneArchivo ? 10 : 0,
    }}>
      {/* Fila principal */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        {/* Toggle disponible */}
        <button
          onClick={handleToggle}
          title={doc.disponible ? 'Marcar como pendiente' : 'Marcar como disponible'}
          style={{
            width: 24, height: 24, borderRadius: 5, flexShrink: 0,
            border: `2px solid ${doc.disponible ? color : '#cbd5e1'}`,
            backgroundColor: doc.disponible ? color : '#ffffff',
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.15s ease',
          }}
        >
          {doc.disponible && <span style={{ color: '#fff', fontSize: 11, fontWeight: 700 }}>✓</span>}
        </button>

        <span style={{ fontSize: 15 }}>📄</span>

        <span style={{
          fontSize: 13, color: doc.disponible ? '#1e293b' : '#64748b',
          fontWeight: doc.disponible ? 600 : 400, flex: 1,
        }}>
          {doc.nombre}
        </span>

        {/* Info del archivo si existe */}
        {tieneArchivo && !editando && (
          <span style={{ fontSize: 11, color: '#64748b', flexShrink: 0 }}>
            {doc.nombre_original?.split('_').slice(1).join('_') || doc.nombre_original}
          </span>
        )}

        {/* Fecha versión (sin archivo) */}
        {doc.fecha_version && !tieneArchivo && !editando && (
          <span style={{ fontSize: 12, color: '#94a3b8', flexShrink: 0 }}>
            {formatFecha(doc.fecha_version)}
          </span>
        )}

        {/* Botones de acción */}
        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          {/* Botón subir archivo */}
          <button
            onClick={() => setModalSubir(true)}
            title={tieneArchivo ? 'Actualizar archivo' : 'Subir archivo'}
            style={{
              padding: '4px 10px', borderRadius: 6,
              border: '1.5px solid #3b82f6', backgroundColor: '#ffffff',
              color: '#3b82f6', fontSize: 12, fontWeight: 600, cursor: 'pointer',
              whiteSpace: 'nowrap',
              transition: 'background 0.12s ease',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#eff6ff'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; }}
          >
            📎 {tieneArchivo ? 'Actualizar' : 'Subir archivo'}
          </button>

          {/* Botón editar detalles */}
          <button
            onClick={() => {
              setForm({ fecha_version: doc.fecha_version || '', url_referencia: doc.url_referencia || '', observaciones: doc.observaciones || '' });
              setEditando(!editando);
            }}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: 13, color: '#94a3b8', padding: '2px 6px', borderRadius: 4,
            }}
            title="Editar detalles"
          >
            {editando ? '▲' : '▼'}
          </button>
        </div>
      </div>

      {/* Archivo adjunto compacto */}
      {tieneArchivo && !editando && (
        <div style={{ marginLeft: 34, marginTop: 4 }}>
          <ArchivoAdjunto
            archivo={doc}
            apiEndpoint={apiEndpoint}
            historialEndpoint={`${apiEndpoint}/historial`}
            nombre={doc.nombre}
            onEliminado={onRecargar}
            onActualizarArchivo={() => setModalSubir(true)}
            compacto
          />
        </div>
      )}

      {/* Panel expandible de detalles */}
      {editando && (
        <div style={{
          backgroundColor: '#f8fafc', borderRadius: 8, padding: 14,
          marginTop: 10, marginLeft: 34,
        }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
            <div style={{ flex: 1, minWidth: 160 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>
                Fecha última versión
              </label>
              <input
                type="date"
                value={form.fecha_version}
                onChange={(e) => setForm((f) => ({ ...f, fecha_version: e.target.value }))}
                style={{ width: '100%', padding: '6px 10px', borderRadius: 6, border: '1.5px solid #d1d5db', fontSize: 13, boxSizing: 'border-box' }}
              />
            </div>
            <div style={{ flex: 2, minWidth: 200 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>
                URL o referencia
              </label>
              <input
                type="text"
                value={form.url_referencia}
                onChange={(e) => setForm((f) => ({ ...f, url_referencia: e.target.value }))}
                placeholder="https://... o nombre del archivo"
                style={{ width: '100%', padding: '6px 10px', borderRadius: 6, border: '1.5px solid #d1d5db', fontSize: 13, boxSizing: 'border-box' }}
              />
            </div>
          </div>
          <div style={{ marginBottom: 10 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>
              Observaciones
            </label>
            <input
              type="text"
              value={form.observaciones}
              onChange={(e) => setForm((f) => ({ ...f, observaciones: e.target.value }))}
              placeholder="Notas adicionales..."
              style={{ width: '100%', padding: '6px 10px', borderRadius: 6, border: '1.5px solid #d1d5db', fontSize: 13, boxSizing: 'border-box' }}
            />
          </div>
          <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
            <button onClick={() => setEditando(false)} style={{ padding: '5px 14px', borderRadius: 6, border: '1px solid #e2e8f0', background: '#fff', color: '#64748b', fontSize: 12, cursor: 'pointer' }}>
              Cancelar
            </button>
            <button onClick={guardar} disabled={guardando} style={{ padding: '5px 14px', borderRadius: 6, border: 'none', backgroundColor: color, color: '#fff', fontWeight: 700, fontSize: 12, cursor: 'pointer' }}>
              {guardando ? '...' : 'Guardar'}
            </button>
          </div>
        </div>
      )}

      {/* Modal de subida */}
      {modalSubir && (
        <ModalSubirArchivo
          nombre={doc.nombre}
          apiEndpoint={apiEndpoint}
          onSubido={handleArchivoSubido}
          onCerrar={() => setModalSubir(false)}
        />
      )}
    </div>
  );
}
