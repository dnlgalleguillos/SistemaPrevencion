import { useState } from 'react';
import ProcedimientoItem from './ProcedimientoItem';
import BarraProgreso from '../RIOHS/BarraProgreso';

function estadoCarpeta(subidos, total) {
  if (total === 0) return { icono: '⬜', colorEstado: '#94a3b8' };
  if (subidos === total) return { icono: '✅', colorEstado: '#22c55e' };
  if (subidos > 0) return { icono: '⚠️', colorEstado: '#f59e0b' };
  return { icono: '⬜', colorEstado: '#ef4444' };
}

export default function CarpetaProcedimiento({
  carpeta, procedimientos, abierta: abiertaInicial,
  onActualizarProcedimiento, onEliminarProcedimiento, onCrearProcedimiento, onEliminarCarpeta, onRecargar,
}) {
  const [abierta, setAbierta] = useState(abiertaInicial || false);
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [creando, setCreando] = useState(false);
  const [confirmarEliminarCarpeta, setConfirmarEliminarCarpeta] = useState(false);
  const [eliminandoCarpeta, setEliminandoCarpeta] = useState(false);

  const subidos = procedimientos.filter((p) => p.archivo_id).length;
  const disponibles = procedimientos.filter((p) => p.disponible).length;
  const total = procedimientos.length;
  const { icono, colorEstado } = estadoCarpeta(subidos, total);

  async function agregarProcedimiento(evento) {
    evento.preventDefault();
    if (!nuevoNombre.trim()) return;
    setCreando(true);
    try {
      await onCrearProcedimiento(carpeta.id, nuevoNombre.trim());
      setNuevoNombre('');
    } finally {
      setCreando(false);
    }
  }

  async function eliminarCarpeta() {
    setEliminandoCarpeta(true);
    try {
      await onEliminarCarpeta(carpeta.id);
    } finally {
      setEliminandoCarpeta(false);
      setConfirmarEliminarCarpeta(false);
    }
  }

  return (
    <div style={{
      backgroundColor: '#ffffff',
      borderLeft: `4px solid ${carpeta.color}`,
      borderRadius: 10,
      marginBottom: 10,
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
      overflow: 'hidden',
    }}>
      {/* Cabecera */}
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <button
          onClick={() => setAbierta((a) => !a)}
          style={{
            flex: 1, textAlign: 'left', background: 'none', border: 'none',
            padding: '16px 20px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 12, minWidth: 0,
          }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f8fafc'; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
        >
          <span style={{ fontSize: 20 }}>📁</span>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>
              {carpeta.nombre}
            </div>
            <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
              {total} procedimientos
              {subidos > 0 && <span style={{ color: '#22c55e', fontWeight: 600 }}> · {subidos} subidos</span>}
              {(total - subidos) > 0 && <span style={{ color: '#f59e0b' }}> · {total - subidos} pendientes</span>}
            </div>
            <div style={{ marginTop: 6, maxWidth: 200 }}>
              <BarraProgreso valor={disponibles} total={total} altura={4} mostrarPorcentaje={false} />
            </div>
          </div>

          <span style={{
            fontSize: 12, fontWeight: 600,
            color: colorEstado,
            backgroundColor: colorEstado + '18',
            padding: '4px 10px', borderRadius: 99,
            flexShrink: 0,
          }}>
            {icono} {subidos}/{total}
          </span>

          <span style={{
            fontSize: 16, color: '#94a3b8',
            transform: abierta ? 'rotate(180deg)' : 'none',
            transition: 'transform 0.2s ease',
            flexShrink: 0, marginLeft: 8,
          }}>
            ▾
          </span>
        </button>

        <button
          onClick={() => setConfirmarEliminarCarpeta(true)}
          title="Eliminar carpeta"
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 15, color: '#ef4444', padding: '8px 16px', flexShrink: 0,
          }}
        >
          🗑
        </button>
      </div>

      {abierta && (
        <div style={{ padding: '0 20px 16px 20px', borderTop: '1px solid #f1f5f9' }}>
          {procedimientos.length === 0 ? (
            <p style={{ color: '#94a3b8', fontSize: 13, padding: '12px 0' }}>Sin procedimientos registrados.</p>
          ) : (
            procedimientos.map((p) => (
              <ProcedimientoItem
                key={p.id}
                procedimiento={p}
                color={carpeta.color}
                onActualizar={onActualizarProcedimiento}
                onEliminar={onEliminarProcedimiento}
                onRecargar={onRecargar}
              />
            ))
          )}

          {/* Agregar procedimiento */}
          <form onSubmit={agregarProcedimiento} style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <input
              type="text"
              value={nuevoNombre}
              onChange={(e) => setNuevoNombre(e.target.value)}
              placeholder="Nombre del nuevo procedimiento (ej: PTS-08 ...)"
              style={{
                flex: 1, padding: '7px 12px', borderRadius: 8,
                border: '1.5px solid #d1d5db', fontSize: 13, boxSizing: 'border-box',
              }}
            />
            <button
              type="submit"
              disabled={creando || !nuevoNombre.trim()}
              style={{
                padding: '7px 16px', borderRadius: 8, border: 'none',
                backgroundColor: carpeta.color, color: '#fff',
                fontWeight: 700, fontSize: 13, cursor: creando ? 'not-allowed' : 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              {creando ? '...' : '+ Agregar'}
            </button>
          </form>
        </div>
      )}

      {confirmarEliminarCarpeta && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 80,
            backgroundColor: 'rgba(0,0,0,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setConfirmarEliminarCarpeta(false); }}
        >
          <div style={{
            backgroundColor: '#ffffff', borderRadius: 14, padding: 28,
            maxWidth: 380, width: '100%', textAlign: 'center',
            boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
          }}>
            <div style={{ fontSize: 36, marginBottom: 12 }}>🗑️</div>
            <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>
              Eliminar carpeta
            </h3>
            <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24, lineHeight: 1.6 }}>
              ¿Seguro que deseas eliminar "{carpeta.nombre}" y sus {total} procedimientos? Esta acción no se puede deshacer.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button
                onClick={() => setConfirmarEliminarCarpeta(false)}
                disabled={eliminandoCarpeta}
                style={{ padding: '9px 24px', borderRadius: 8, border: '1.5px solid #e2e8f0', background: '#f8fafc', color: '#64748b', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}
              >
                Cancelar
              </button>
              <button
                onClick={eliminarCarpeta}
                disabled={eliminandoCarpeta}
                style={{ padding: '9px 24px', borderRadius: 8, border: 'none', backgroundColor: '#ef4444', color: '#ffffff', fontWeight: 700, fontSize: 14, cursor: eliminandoCarpeta ? 'not-allowed' : 'pointer' }}
              >
                {eliminandoCarpeta ? 'Eliminando...' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
