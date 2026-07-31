import { useState } from 'react';
import api from '../../utils/api';

export default function ResultadoPTS({ resultado, datosForm, onGuardado, onRegenerarIA }) {
  const [nombre, setNombre] = useState(resultado.nombre_sugerido || '');
  const [guardando, setGuardando] = useState(false);
  const [guardado, setGuardado] = useState(false);
  const [error, setError] = useState(null);

  const handleGuardar = async () => {
    if (!nombre.trim()) { setError('El procedimiento necesita un nombre.'); return; }
    setGuardando(true);
    setError(null);
    try {
      await api.post('/procedimientos', {
        carpeta_id: datosForm.carpeta_id,
        nombre: nombre.trim(),
        contenido_ia: resultado,
        generado_por_ia: true,
      });
      setGuardado(true);
      if (onGuardado) onGuardado();
    } catch (e) {
      setError(e.response?.data?.error || e.message);
    } finally {
      setGuardando(false);
    }
  };

  const tarjeta = {
    backgroundColor: '#f8fafc', borderRadius: 10, padding: 16,
    border: '1px solid #e2e8f0', marginBottom: 14,
  };
  const tituloTarjeta = {
    fontSize: 12, fontWeight: 700, color: '#1e3a8a', margin: '0 0 8px 0',
    textTransform: 'uppercase', letterSpacing: '0.05em',
  };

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
            {datosForm.area} · {datosForm.tarea}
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
              ✅ Guardado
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
          ⚠️ {error}
        </div>
      )}

      {/* Nombre editable */}
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
          Nombre del procedimiento
        </label>
        <input
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          disabled={guardado}
          style={{
            width: '100%', padding: '9px 12px', borderRadius: 8,
            border: '1.5px solid #e2e8f0', fontSize: 14, color: '#1e293b',
            boxSizing: 'border-box',
          }}
        />
      </div>

      {resultado.objetivo && (
        <div style={tarjeta}>
          <p style={tituloTarjeta}>Objetivo</p>
          <p style={{ fontSize: 14, color: '#334155', margin: 0, lineHeight: 1.6 }}>{resultado.objetivo}</p>
        </div>
      )}

      {resultado.alcance && (
        <div style={tarjeta}>
          <p style={tituloTarjeta}>Alcance</p>
          <p style={{ fontSize: 14, color: '#334155', margin: 0, lineHeight: 1.6 }}>{resultado.alcance}</p>
        </div>
      )}

      {resultado.riesgos_asociados?.length > 0 && (
        <div style={tarjeta}>
          <p style={tituloTarjeta}>Riesgos asociados</p>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {resultado.riesgos_asociados.map((r, i) => (
              <span key={i} style={{
                padding: '4px 10px', borderRadius: 99, fontSize: 12, fontWeight: 600,
                backgroundColor: '#fef2f2', color: '#dc2626', border: '1px solid #fecaca',
              }}>
                {r}
              </span>
            ))}
          </div>
        </div>
      )}

      {resultado.materiales_epp?.length > 0 && (
        <div style={tarjeta}>
          <p style={tituloTarjeta}>🦺 Materiales / EPP requerido</p>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {resultado.materiales_epp.map((m, i) => (
              <span key={i} style={{
                padding: '4px 10px', borderRadius: 99, fontSize: 12, fontWeight: 600,
                backgroundColor: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe',
              }}>
                {m}
              </span>
            ))}
          </div>
        </div>
      )}

      {resultado.pasos?.length > 0 && (
        <div style={tarjeta}>
          <p style={tituloTarjeta}>Pasos del procedimiento</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {resultado.pasos.map((p, i) => (
              <div key={i} style={{ display: 'flex', gap: 10 }}>
                <span style={{
                  flexShrink: 0, width: 24, height: 24, borderRadius: '50%',
                  backgroundColor: '#1e3a8a', color: '#fff', fontSize: 12, fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {p.numero ?? i + 1}
                </span>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: 14, color: '#1e293b', margin: 0, lineHeight: 1.5 }}>{p.descripcion}</p>
                  {p.punto_critico && (
                    <p style={{ fontSize: 12, color: '#b45309', margin: '4px 0 0 0', fontWeight: 600 }}>
                      ⚠️ Punto crítico: {p.punto_critico}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {resultado.referencias_normativas?.length > 0 && (
        <div style={tarjeta}>
          <p style={tituloTarjeta}>Referencias normativas</p>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {resultado.referencias_normativas.map((n, i) => (
              <span key={i} style={{
                padding: '4px 10px', borderRadius: 99, fontSize: 12, fontWeight: 600,
                backgroundColor: '#f5f3ff', color: '#5b21b6', border: '1px solid #ddd6fe',
              }}>
                {n}
              </span>
            ))}
          </div>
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
            {guardando ? '⏳ Guardando en sistema...' : '💾 Guardar Procedimiento'}
          </button>
        </div>
      )}
    </div>
  );
}
