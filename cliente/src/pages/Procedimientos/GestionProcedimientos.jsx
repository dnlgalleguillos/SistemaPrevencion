import { useEffect, useRef, useState } from 'react';
import api from '../../utils/api';
import CarpetaProcedimiento from '../../components/Procedimientos/CarpetaProcedimiento';
import FormularioGeneracionPTS from '../../components/Procedimientos/FormularioGeneracionPTS';
import GenerandoPTS from '../../components/Procedimientos/GenerandoPTS';
import ResultadoPTS from '../../components/Procedimientos/ResultadoPTS';
import { generarProcedimientoConIA } from '../../utils/generarProcedimientoIA';

const COLORES_DISPONIBLES = ['#ef4444', '#f59e0b', '#22c55e', '#0ea5e9', '#6366f1', '#8b5cf6', '#ec4899', '#1e3a8a'];

function iconoBadge(disponibles, total) {
  if (total === 0) return '⬜';
  if (disponibles === total) return '✅';
  if (disponibles > 0) return '⚠️';
  return '⬜';
}

function colorBadge(disponibles, total) {
  if (total === 0 || disponibles === 0) return '#94a3b8';
  if (disponibles === total) return '#22c55e';
  return '#f59e0b';
}

export default function GestionProcedimientos() {
  const [carpetas, setCarpetas] = useState([]);
  const [procedimientos, setProcedimientos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [carpetaAbierta, setCarpetaAbierta] = useState(null);
  const [formNuevaCarpeta, setFormNuevaCarpeta] = useState(false);
  const [nombreCarpeta, setNombreCarpeta] = useState('');
  const [colorCarpeta, setColorCarpeta] = useState(COLORES_DISPONIBLES[0]);
  const [creandoCarpeta, setCreandoCarpeta] = useState(false);
  const carpetaRefs = useRef({});

  const [overlayIA, setOverlayIA] = useState(false);
  const [faseIA, setFaseIA] = useState('formulario'); // formulario | generando | resultado
  const [datosFormIA, setDatosFormIA] = useState(null);
  const [resultadoIA, setResultadoIA] = useState(null);
  const [errorIA, setErrorIA] = useState(null);

  async function cargar() {
    try {
      const [rc, rp] = await Promise.all([
        api.get('/procedimientos/carpetas'),
        api.get('/procedimientos'),
      ]);
      setCarpetas(rc.data);
      setProcedimientos(rp.data);
    } catch (e) {
      console.error('Error cargando procedimientos', e);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => { cargar(); }, []);

  async function actualizarProcedimiento(id, datos) {
    await api.put(`/procedimientos/${id}`, datos);
    await cargar();
  }

  async function eliminarProcedimiento(id) {
    await api.delete(`/procedimientos/${id}`);
    await cargar();
  }

  async function crearProcedimiento(carpetaId, nombre) {
    await api.post('/procedimientos', { carpeta_id: carpetaId, nombre });
    await cargar();
  }

  async function eliminarCarpeta(id) {
    await api.delete(`/procedimientos/carpetas/${id}`);
    await cargar();
  }

  async function crearCarpeta(evento) {
    evento.preventDefault();
    if (!nombreCarpeta.trim()) return;
    setCreandoCarpeta(true);
    try {
      await api.post('/procedimientos/carpetas', { nombre: nombreCarpeta.trim(), color: colorCarpeta });
      setNombreCarpeta('');
      setColorCarpeta(COLORES_DISPONIBLES[0]);
      setFormNuevaCarpeta(false);
      await cargar();
    } finally {
      setCreandoCarpeta(false);
    }
  }

  function abrirCarpeta(id) {
    setCarpetaAbierta(id);
    setTimeout(() => {
      carpetaRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }

  function abrirOverlayIA() {
    setFaseIA('formulario');
    setDatosFormIA(null);
    setResultadoIA(null);
    setErrorIA(null);
    setOverlayIA(true);
  }

  function cerrarOverlayIA() {
    setOverlayIA(false);
  }

  async function iniciarGeneracionIA(datos) {
    setDatosFormIA(datos);
    setFaseIA('generando');
    setErrorIA(null);
    try {
      const resultado = await generarProcedimientoConIA(datos);
      setResultadoIA(resultado);
      setFaseIA('resultado');
    } catch (e) {
      setErrorIA(e.message);
      setFaseIA('formulario');
    }
  }

  function regenerarIA() {
    setFaseIA('formulario');
    setResultadoIA(null);
    setErrorIA(null);
  }

  async function handleGuardadoIA() {
    setOverlayIA(false);
    await cargar();
  }

  if (cargando) {
    return (
      <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8', fontSize: 15 }}>
        Cargando procedimientos de trabajo...
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto' }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between',
        marginBottom: 24, flexWrap: 'wrap', gap: 12,
      }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e3a8a', margin: 0 }}>
            Procedimientos de Trabajo Seguro (PTS)
          </h1>
          <p style={{ fontSize: 14, color: '#6b7280', margin: '4px 0 0' }}>
            Organiza y mantén vigentes los procedimientos de trabajo seguro por área
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
          <button
            onClick={abrirOverlayIA}
            style={{
              background: 'linear-gradient(135deg, #1e3a8a, #7c3aed)', color: '#ffffff', border: 'none',
              borderRadius: 8, padding: '10px 18px', fontSize: 13, fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            ✨ Generar con IA
          </button>
          <button
            onClick={() => setFormNuevaCarpeta((v) => !v)}
            style={{
              backgroundColor: '#1e3a8a', color: '#ffffff', border: 'none',
              borderRadius: 8, padding: '10px 18px', fontSize: 13, fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            + Nueva carpeta
          </button>
        </div>
      </div>

      {/* Card informativa */}
      <div style={{
        backgroundColor: '#eff6ff', borderLeft: '4px solid #1e3a8a',
        borderRadius: 10, padding: '14px 18px', marginBottom: 20,
        fontSize: 13, color: '#1e3a8a', lineHeight: 1.7,
      }}>
        Organiza los Procedimientos de Trabajo Seguro (PTS) en carpetas por área o tipo de
        tarea. Crea carpetas y procedimientos según los necesites, sube el documento vigente
        de cada uno y lleva el historial de versiones.
      </div>

      {/* Formulario nueva carpeta */}
      {formNuevaCarpeta && (
        <form onSubmit={crearCarpeta} style={{
          backgroundColor: '#ffffff', border: '1.5px solid #e2e8f0', borderRadius: 10,
          padding: 16, marginBottom: 20, display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end',
        }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>
              Nombre de la carpeta
            </label>
            <input
              type="text"
              value={nombreCarpeta}
              onChange={(e) => setNombreCarpeta(e.target.value)}
              placeholder="Ej: Trabajo con Sustancias Peligrosas"
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1.5px solid #d1d5db', fontSize: 13, boxSizing: 'border-box' }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#374151', marginBottom: 4 }}>
              Color
            </label>
            <div style={{ display: 'flex', gap: 6 }}>
              {COLORES_DISPONIBLES.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColorCarpeta(c)}
                  title={c}
                  style={{
                    width: 24, height: 24, borderRadius: '50%', backgroundColor: c,
                    border: colorCarpeta === c ? '2.5px solid #0f172a' : '2px solid transparent',
                    cursor: 'pointer', padding: 0,
                  }}
                />
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button
              type="button"
              onClick={() => setFormNuevaCarpeta(false)}
              style={{ padding: '8px 16px', borderRadius: 8, border: '1.5px solid #e2e8f0', background: '#f8fafc', color: '#64748b', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={creandoCarpeta || !nombreCarpeta.trim()}
              style={{ padding: '8px 16px', borderRadius: 8, border: 'none', backgroundColor: '#1e3a8a', color: '#fff', fontWeight: 700, fontSize: 13, cursor: creandoCarpeta ? 'not-allowed' : 'pointer' }}
            >
              {creandoCarpeta ? 'Creando...' : 'Crear carpeta'}
            </button>
          </div>
        </form>
      )}

      {/* Mini-badges de estado por carpeta */}
      {carpetas.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          {carpetas.map((c) => {
            const docs = procedimientos.filter((p) => p.carpeta_id === c.id);
            const disp = docs.filter((p) => p.disponible).length;
            return (
              <button
                key={c.id}
                onClick={() => abrirCarpeta(c.id)}
                title={c.nombre}
                style={{
                  padding: '5px 12px', borderRadius: 99,
                  border: `1.5px solid ${c.color}33`,
                  backgroundColor: '#ffffff', cursor: 'pointer',
                  fontSize: 12, fontWeight: 700,
                  color: colorBadge(disp, docs.length),
                  display: 'flex', alignItems: 'center', gap: 4,
                }}
              >
                {c.nombre} {iconoBadge(disp, docs.length)}
              </button>
            );
          })}
        </div>
      )}

      {/* Acordeón de carpetas */}
      {carpetas.length === 0 ? (
        <p style={{ textAlign: 'center', padding: 40, color: '#94a3b8', fontSize: 14 }}>
          Aún no hay carpetas. Crea la primera con "+ Nueva carpeta".
        </p>
      ) : (
        carpetas.map((c) => (
          <div key={c.id} ref={(el) => { carpetaRefs.current[c.id] = el; }}>
            <CarpetaProcedimiento
              carpeta={c}
              procedimientos={procedimientos.filter((p) => p.carpeta_id === c.id)}
              abierta={carpetaAbierta === c.id}
              onActualizarProcedimiento={actualizarProcedimiento}
              onEliminarProcedimiento={eliminarProcedimiento}
              onCrearProcedimiento={crearProcedimiento}
              onEliminarCarpeta={eliminarCarpeta}
              onRecargar={cargar}
            />
          </div>
        ))
      )}

      {/* Overlay de generación con IA */}
      {overlayIA && (
        <div
          style={{
            position: 'fixed', inset: 0, zIndex: 100,
            backgroundColor: 'rgba(15, 23, 42, 0.6)',
            display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
            padding: '32px 16px', overflowY: 'auto',
          }}
          onClick={(e) => { if (e.target === e.currentTarget) cerrarOverlayIA(); }}
        >
          <div style={{
            backgroundColor: '#ffffff', borderRadius: 16, padding: 28,
            width: '100%', maxWidth: 720, boxShadow: '0 16px 48px rgba(0,0,0,0.25)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', margin: 0 }}>
                ✨ Generar Procedimiento con IA
              </h2>
              <button
                onClick={cerrarOverlayIA}
                style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8', lineHeight: 1 }}
              >
                ✕
              </button>
            </div>

            {errorIA && (
              <div style={{
                backgroundColor: '#fef2f2', border: '1px solid #fca5a5',
                borderRadius: 8, padding: '12px 16px', marginBottom: 16,
                fontSize: 13, color: '#dc2626',
              }}>
                <strong>⚠️ Error al generar:</strong> {errorIA}
                <br />
                <span style={{ fontSize: 12 }}>
                  Verifica que ANTHROPIC_API_KEY esté configurada en el servidor (.env).
                </span>
              </div>
            )}

            {faseIA === 'formulario' && (
              <FormularioGeneracionPTS carpetaSugerida={carpetaAbierta} onGenerar={iniciarGeneracionIA} />
            )}
            {faseIA === 'generando' && <GenerandoPTS datos={datosFormIA} />}
            {faseIA === 'resultado' && resultadoIA && (
              <ResultadoPTS
                resultado={resultadoIA}
                datosForm={datosFormIA}
                onGuardado={handleGuardadoIA}
                onRegenerarIA={regenerarIA}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}
