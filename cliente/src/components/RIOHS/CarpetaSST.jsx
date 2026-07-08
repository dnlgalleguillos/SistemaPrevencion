import { useState } from 'react';
import DocumentoSST from './DocumentoSST';
import BarraProgreso from './BarraProgreso';

function estadoCarpeta(subidos, total) {
  if (total === 0) return { icono: '⬜', colorEstado: '#94a3b8' };
  if (subidos === total) return { icono: '✅', colorEstado: '#22c55e' };
  if (subidos > 0) return { icono: '⚠️', colorEstado: '#f59e0b' };
  return { icono: '⬜', colorEstado: '#ef4444' };
}

export default function CarpetaSST({ carpeta, documentos, abierta: abiertaInicial, onActualizar, onRecargar }) {
  const [abierta, setAbierta] = useState(abiertaInicial || false);

  // "subidos" = docs con archivo real adjunto; "disponibles" = toggle marcado
  const subidos = documentos.filter((d) => d.archivo_id).length;
  const disponibles = documentos.filter((d) => d.disponible).length;
  const total = documentos.length;
  const { icono, colorEstado } = estadoCarpeta(subidos, total);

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
      <button
        onClick={() => setAbierta((a) => !a)}
        style={{
          width: '100%', textAlign: 'left', background: 'none', border: 'none',
          padding: '16px 20px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 12,
        }}
        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f8fafc'; }}
        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
      >
        <span style={{ fontSize: 20 }}>📁</span>

        {/* Nombre + estadísticas + barra */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>
            Carpeta {carpeta.numero} — {carpeta.nombre}
          </div>
          <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>
            {total} documentos
            {subidos > 0 && <span style={{ color: '#22c55e', fontWeight: 600 }}> · {subidos} subidos</span>}
            {(total - subidos) > 0 && <span style={{ color: '#f59e0b' }}> · {total - subidos} pendientes</span>}
          </div>
          {/* Barra de progreso mini */}
          <div style={{ marginTop: 6, maxWidth: 200 }}>
            <BarraProgreso valor={disponibles} total={total} altura={4} mostrarPorcentaje={false} />
          </div>
        </div>

        {/* Badge estado */}
        <span style={{
          fontSize: 12, fontWeight: 600,
          color: colorEstado,
          backgroundColor: colorEstado + '18',
          padding: '4px 10px', borderRadius: 99,
          flexShrink: 0,
        }}>
          {icono} {subidos}/{total}
        </span>

        {/* Flecha */}
        <span style={{
          fontSize: 16, color: '#94a3b8',
          transform: abierta ? 'rotate(180deg)' : 'none',
          transition: 'transform 0.2s ease',
          flexShrink: 0,
        }}>
          ▾
        </span>
      </button>

      {/* Lista de documentos */}
      {abierta && (
        <div style={{ padding: '0 20px 16px 20px', borderTop: '1px solid #f1f5f9' }}>
          {documentos.length === 0 ? (
            <p style={{ color: '#94a3b8', fontSize: 13, padding: '12px 0' }}>Sin documentos registrados.</p>
          ) : (
            documentos.map((doc) => (
              <DocumentoSST
                key={doc.id}
                doc={doc}
                color={carpeta.color}
                onActualizar={onActualizar}
                onRecargar={onRecargar}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
}
