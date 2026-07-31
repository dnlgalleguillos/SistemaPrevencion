import { useState } from 'react';
import ModalSubirArchivo from '../RIOHS/ModalSubirArchivo';
import ArchivoAdjunto from '../RIOHS/ArchivoAdjunto';

function formatFecha(fecha) {
  if (!fecha) return '';
  const [y, m, d] = fecha.split('-');
  return `${d}/${m}/${y}`;
}

export default function ProcedimientoItem({ procedimiento, color, onActualizar, onEliminar, onRecargar }) {
  const [editando, setEditando] = useState(false);
  const [form, setForm] = useState({
    fecha_version: procedimiento.fecha_version || '',
    url_referencia: procedimiento.url_referencia || '',
    observaciones: procedimiento.observaciones || '',
  });
  const [guardando, setGuardando] = useState(false);
  const [modalSubir, setModalSubir] = useState(false);
  const [confirmarEliminar, setConfirmarEliminar] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [verContenido, setVerContenido] = useState(false);

  const tieneArchivo = Boolean(procedimiento.archivo_id);
  const apiEndpoint = `/api/procedimientos/${procedimiento.id}`;

  let contenidoIA = null;
  if (procedimiento.generado_por_ia && procedimiento.contenido_ia) {
    try { contenidoIA = JSON.parse(procedimiento.contenido_ia); } catch { contenidoIA = null; }
  }

  const handleToggle = async () => {
    await onActualizar(procedimiento.id, { ...procedimiento, disponible: !procedimiento.disponible });
  };

  const guardar = async () => {
    setGuardando(true);
    await onActualizar(procedimiento.id, { ...procedimiento, ...form });
    setGuardando(false);
    setEditando(false);
  };

  const eliminar = async () => {
    setEliminando(true);
    try {
      await onEliminar(procedimiento.id);
    } finally {
      setEliminando(false);
      setConfirmarEliminar(false);
    }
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
          title={procedimiento.disponible ? 'Marcar como pendiente' : 'Marcar como disponible'}
          style={{
            width: 24, height: 24, borderRadius: 5, flexShrink: 0,
            border: `2px solid ${procedimiento.disponible ? color : '#cbd5e1'}`,
            backgroundColor: procedimiento.disponible ? color : '#ffffff',
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'all 0.15s ease',
          }}
        >
          {procedimiento.disponible ? <span style={{ color: '#fff', fontSize: 11, fontWeight: 700 }}>✓</span> : null}
        </button>

        <span style={{ fontSize: 15 }}>📄</span>

        <span style={{
          fontSize: 13, color: procedimiento.disponible ? '#1e293b' : '#64748b',
          fontWeight: procedimiento.disponible ? 600 : 400, flex: 1,
        }}>
          {procedimiento.nombre}
        </span>

        {procedimiento.generado_por_ia ? (
          <span style={{
            padding: '2px 8px', borderRadius: 99, fontSize: 10, fontWeight: 700,
            backgroundColor: '#f5f3ff', border: '1px solid #c4b5fd', color: '#7c3aed',
            flexShrink: 0,
          }}>
            ✨ IA
          </span>
        ) : null}

        {tieneArchivo && !editando && (
          <span style={{ fontSize: 11, color: '#64748b', flexShrink: 0 }}>
            {procedimiento.nombre_original?.split('_').slice(1).join('_') || procedimiento.nombre_original}
          </span>
        )}

        {procedimiento.fecha_version && !tieneArchivo && !editando && (
          <span style={{ fontSize: 12, color: '#94a3b8', flexShrink: 0 }}>
            {formatFecha(procedimiento.fecha_version)}
          </span>
        )}

        {/* Botones de acción */}
        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
          {contenidoIA && (
            <button
              onClick={() => setVerContenido((v) => !v)}
              title="Ver contenido generado"
              style={{
                padding: '4px 10px', borderRadius: 6,
                border: '1.5px solid #7c3aed', backgroundColor: '#ffffff',
                color: '#7c3aed', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              📄 {verContenido ? 'Ocultar contenido' : 'Ver contenido'}
            </button>
          )}
          <button
            onClick={() => setModalSubir(true)}
            title={tieneArchivo ? 'Actualizar archivo' : 'Subir archivo'}
            style={{
              padding: '4px 10px', borderRadius: 6,
              border: '1.5px solid #3b82f6', backgroundColor: '#ffffff',
              color: '#3b82f6', fontSize: 12, fontWeight: 600, cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            📎 {tieneArchivo ? 'Actualizar' : 'Subir archivo'}
          </button>

          <button
            onClick={() => {
              setForm({ fecha_version: procedimiento.fecha_version || '', url_referencia: procedimiento.url_referencia || '', observaciones: procedimiento.observaciones || '' });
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

          <button
            onClick={() => setConfirmarEliminar(true)}
            title="Eliminar procedimiento"
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              fontSize: 13, color: '#ef4444', padding: '2px 6px', borderRadius: 4,
            }}
          >
            🗑
          </button>
        </div>
      </div>

      {tieneArchivo && !editando && (
        <div style={{ marginLeft: 34, marginTop: 4 }}>
          <ArchivoAdjunto
            archivo={procedimiento}
            apiEndpoint={apiEndpoint}
            historialEndpoint={`${apiEndpoint}/historial`}
            nombre={procedimiento.nombre}
            onEliminado={onRecargar}
            onActualizarArchivo={() => setModalSubir(true)}
            compacto
          />
        </div>
      )}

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

      {verContenido && contenidoIA && (
        <div style={{
          backgroundColor: '#f8fafc', borderRadius: 8, padding: 14,
          marginTop: 10, marginLeft: 34, border: '1px solid #e2e8f0',
        }}>
          {contenidoIA.objetivo && (
            <div style={{ marginBottom: 10 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#7c3aed', margin: '0 0 3px 0', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Objetivo</p>
              <p style={{ fontSize: 13, color: '#334155', margin: 0, lineHeight: 1.5 }}>{contenidoIA.objetivo}</p>
            </div>
          )}
          {contenidoIA.alcance && (
            <div style={{ marginBottom: 10 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#7c3aed', margin: '0 0 3px 0', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Alcance</p>
              <p style={{ fontSize: 13, color: '#334155', margin: 0, lineHeight: 1.5 }}>{contenidoIA.alcance}</p>
            </div>
          )}
          {contenidoIA.materiales_epp?.length > 0 && (
            <div style={{ marginBottom: 10 }}>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#7c3aed', margin: '0 0 5px 0', textTransform: 'uppercase', letterSpacing: '0.04em' }}>EPP / Materiales</p>
              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                {contenidoIA.materiales_epp.map((m, i) => (
                  <span key={i} style={{ padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 600, backgroundColor: '#eff6ff', color: '#1d4ed8' }}>{m}</span>
                ))}
              </div>
            </div>
          )}
          {contenidoIA.pasos?.length > 0 && (
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#7c3aed', margin: '0 0 6px 0', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Pasos</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {contenidoIA.pasos.map((p, i) => (
                  <div key={i} style={{ fontSize: 13, color: '#334155', lineHeight: 1.5 }}>
                    <strong>{p.numero ?? i + 1}.</strong> {p.descripcion}
                    {p.punto_critico && (
                      <span style={{ display: 'block', fontSize: 11, color: '#b45309', fontWeight: 600 }}>⚠️ {p.punto_critico}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {modalSubir && (
        <ModalSubirArchivo
          nombre={procedimiento.nombre}
          apiEndpoint={apiEndpoint}
          onSubido={onRecargar}
          onCerrar={() => setModalSubir(false)}
        />
      )}

      {confirmarEliminar && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 80,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setConfirmarEliminar(false); }}
        >
          <div style={{
            backgroundColor: '#ffffff', borderRadius: 14, padding: 28,
            maxWidth: 380, width: '100%', textAlign: 'center',
            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
          }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🗑️</div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>
              Eliminar procedimiento
            </h3>
            <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24, lineHeight: 1.6 }}>
              ¿Seguro que deseas eliminar "{procedimiento.nombre}"? Esta acción no se puede deshacer.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button
                onClick={() => setConfirmarEliminar(false)}
                disabled={eliminando}
                style={{ padding: '9px 24px', borderRadius: 8, border: '1.5px solid #e2e8f0', background: '#f8fafc', color: '#64748b', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}
              >
                Cancelar
              </button>
              <button
                onClick={eliminar}
                disabled={eliminando}
                style={{ padding: '9px 24px', borderRadius: 8, border: 'none', backgroundColor: '#ef4444', color: '#ffffff', fontWeight: 700, fontSize: 14, cursor: eliminando ? 'not-allowed' : 'pointer' }}
              >
                {eliminando ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
