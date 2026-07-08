import { useState } from 'react';
import TablaIPER from './TablaIPER';
import { guardarMatriz } from '../../utils/generarIPER';

export default function ResultadoGenerado({ resultado, datosForm, onGuardado, onRegenerarIA }) {
  const [peligros, setPeligros] = useState(resultado.peligros || []);
  const [guardando, setGuardando] = useState(false);
  const [guardado, setGuardado] = useState(false);
  const [error, setError] = useState(null);

  const cambiarPeligro = (id, nuevoPeligro) => {
    setPeligros((prev) => prev.map((p, i) => (p.id === id || i === id ? nuevoPeligro : p)));
  };

  const handleGuardar = async () => {
    setGuardando(true);
    setError(null);
    try {
      const nueva = await guardarMatriz({
        ...datosForm,
        alerta_calama: resultado.alerta_calama,
        recomendaciones: resultado.recomendaciones,
        generado_por_ia: true,
        peligros,
      });
      setGuardado(true);
      if (onGuardado) onGuardado(nueva);
    } catch (e) {
      setError(e.message);
    } finally {
      setGuardando(false);
    }
  };

  const criticos = peligros.filter((p) => p.clasificacion === 'Crítico').length;

  return (
    <div>
      {/* Banner IA */}
      <div style={{
        background: 'linear-gradient(135deg, #1e3a8a, #7c3aed)',
        borderRadius: 12, padding: '16px 20px', marginBottom: 18,
        display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap',
      }}>
        <span style={{ fontSize: 32 }}>🤖</span>
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: '#fff', marginBottom: 2 }}>
            Generado con Claude Sonnet (IA) · DS N°44
          </div>
          <div style={{ fontSize: 13, color: '#c7d2fe' }}>
            {datosForm.area} · {datosForm.cargo} · {datosForm.actividad}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            onClick={onRegenerarIA}
            style={{
              padding: '8px 16px', borderRadius: 8,
              border: '1.5px solid rgba(255,255,255,0.3)',
              backgroundColor: 'rgba(255,255,255,0.1)',
              color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer',
            }}
          >
            🔄 Regenerar
          </button>
          {!guardado && (
            <button
              onClick={handleGuardar}
              disabled={guardando}
              style={{
                padding: '8px 16px', borderRadius: 8, border: 'none',
                backgroundColor: '#fff', color: '#1e3a8a',
                fontSize: 13, fontWeight: 800, cursor: 'pointer',
              }}
            >
              {guardando ? '⏳ Guardando...' : '💾 Guardar en sistema'}
            </button>
          )}
          {guardado && (
            <span style={{
              padding: '8px 16px', borderRadius: 8,
              backgroundColor: '#22c55e', color: '#fff',
              fontSize: 13, fontWeight: 700,
            }}>
              ✅ Guardada
            </span>
          )}
        </div>
      </div>

      {error && (
        <div style={{
          backgroundColor: '#fef2f2', border: '1px solid #fca5a5',
          borderRadius: 8, padding: '10px 14px', marginBottom: 14,
          fontSize: 13, color: '#dc2626',
        }}>
          ⚠️ Error al guardar: {error}
        </div>
      )}

      {/* Alerta Calama */}
      {resultado.alerta_calama && (
        <div style={{
          backgroundColor: '#fef9c3', border: '1.5px solid #fde047',
          borderRadius: 10, padding: '12px 16px', marginBottom: 16,
          fontSize: 13, color: '#854d0e', display: 'flex', gap: 10,
        }}>
          <span style={{ fontSize: 18, flexShrink: 0 }}>☀️</span>
          <div>{resultado.alerta_calama}</div>
        </div>
      )}

      {/* Mini-cards de resumen */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginBottom: 18 }}>
        {[
          { label: 'Total peligros', valor: peligros.length, color: '#1e3a8a', bg: '#eff6ff' },
          { label: 'Críticos', valor: criticos, color: '#dc2626', bg: '#fef2f2' },
          { label: 'Dotación', valor: (datosForm.hombres || 0) + (datosForm.mujeres || 0), color: '#7c3aed', bg: '#f5f3ff' },
          { label: 'Con perspectiva género', valor: peligros.filter((p) => p.considera_genero).length, color: '#db2777', bg: '#fdf4ff' },
        ].map(({ label, valor, color, bg }) => (
          <div key={label} style={{
            backgroundColor: bg, borderRadius: 10, padding: '12px 14px', textAlign: 'center',
            border: `1.5px solid ${color}22`,
          }}>
            <div style={{ fontSize: 24, fontWeight: 800, color }}>{valor}</div>
            <div style={{ fontSize: 11, color, fontWeight: 600, marginTop: 2 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Tabla editable */}
      <TablaIPER
        peligros={peligros}
        editable={!guardado}
        onCambiarPeligro={cambiarPeligro}
      />

      {/* Recomendaciones */}
      {resultado.recomendaciones?.length > 0 && (
        <div style={{
          backgroundColor: '#f0fdf4', border: '1px solid #86efac',
          borderRadius: 10, padding: '14px 18px', marginTop: 18,
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#16a34a', marginBottom: 10 }}>
            ✅ Recomendaciones prioritarias
          </div>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {resultado.recomendaciones.map((r, i) => (
              <li key={i} style={{ fontSize: 13, color: '#14532d', marginBottom: 4 }}>{r}</li>
            ))}
          </ul>
        </div>
      )}

      {!guardado && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 20 }}>
          <button
            onClick={handleGuardar}
            disabled={guardando}
            style={{
              padding: '12px 32px',
              background: 'linear-gradient(135deg, #1e3a8a, #3b82f6)',
              color: '#fff', border: 'none', borderRadius: 10,
              fontSize: 15, fontWeight: 700, cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(59,130,246,0.35)',
            }}
          >
            {guardando ? '⏳ Guardando en sistema...' : '💾 Guardar Matriz IPER'}
          </button>
        </div>
      )}
    </div>
  );
}
