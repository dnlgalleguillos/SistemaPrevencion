import { useEffect, useState } from 'react';
import FormularioGeneracion from '../../components/MatrizIPER/FormularioGeneracion';
import PantallaGenerando from '../../components/MatrizIPER/PantallaGenerando';
import ResultadoGenerado from '../../components/MatrizIPER/ResultadoGenerado';
import TablaIPER from '../../components/MatrizIPER/TablaIPER';
import DashboardRiesgos from '../../components/MatrizIPER/DashboardRiesgos';
import GestionProcedimientos from '../Procedimientos/GestionProcedimientos';
import { generarIPERconIA } from '../../utils/generarIPER';

// ============================================================
// Tab 1 — Listado de matrices
// ============================================================

function badgeEstado(estado) {
  const cfg = {
    vigente: { bg: '#dcfce7', color: '#16a34a', label: 'Vigente' },
    revision: { bg: '#fef9c3', color: '#ca8a04', label: 'En revisión' },
    vencida: { bg: '#fef2f2', color: '#dc2626', label: 'Vencida' },
  }[estado] || { bg: '#f1f5f9', color: '#64748b', label: estado };
  return (
    <span style={{
      padding: '3px 10px', borderRadius: 99,
      backgroundColor: cfg.bg, color: cfg.color,
      fontSize: 11, fontWeight: 700,
    }}>
      {cfg.label}
    </span>
  );
}

function badgeNivel(clasificacion, cantidad) {
  if (!cantidad) return null;
  const col = {
    Crítico: '#dc2626', Alto: '#ea580c', Medio: '#ca8a04', Bajo: '#16a34a',
  }[clasificacion] || '#64748b';
  return (
    <span key={clasificacion} style={{
      display: 'inline-flex', alignItems: 'center', gap: 3,
      padding: '2px 7px', borderRadius: 99,
      backgroundColor: col + '18', border: `1px solid ${col}44`,
      color: col, fontSize: 11, fontWeight: 700,
    }}>
      {cantidad} {clasificacion}
    </span>
  );
}

function ListadoMatrices({ onVerMatriz }) {
  const [matrices, setMatrices] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtroArea, setFiltroArea] = useState('');
  const [expandida, setExpandida] = useState(null);
  const [peligrosCache, setPeligrosCache] = useState({});

  useEffect(() => {
    fetch('/api/matriz-iper')
      .then((r) => r.json())
      .then((d) => { setMatrices(d); setCargando(false); })
      .catch(() => setCargando(false));
  }, []);

  const cargarPeligros = async (id) => {
    if (peligrosCache[id]) {
      setExpandida(expandida === id ? null : id);
      return;
    }
    const r = await fetch(`/api/matriz-iper/${id}`);
    const d = await r.json();
    setPeligrosCache((c) => ({ ...c, [id]: d.peligros }));
    setExpandida(expandida === id ? null : id);
  };

  const eliminar = async (id) => {
    if (!window.confirm('¿Eliminar esta matriz IPER? Esta acción no se puede deshacer.')) return;
    await fetch(`/api/matriz-iper/${id}`, { method: 'DELETE' });
    setMatrices((m) => m.filter((x) => x.id !== id));
  };

  const areas = [...new Set(matrices.map((m) => m.area))].sort();
  const filtradas = filtroArea ? matrices.filter((m) => m.area === filtroArea) : matrices;

  if (cargando) return <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>Cargando matrices...</div>;

  return (
    <div>
      {/* Filtro */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center' }}>
        <select
          value={filtroArea}
          onChange={(e) => setFiltroArea(e.target.value)}
          style={{ padding: '8px 12px', borderRadius: 8, border: '1.5px solid #e2e8f0', fontSize: 13, color: '#1e293b' }}
        >
          <option value="">Todas las áreas</option>
          {areas.map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <span style={{ fontSize: 13, color: '#94a3b8' }}>{filtradas.length} matriz{filtradas.length !== 1 ? 'ces' : ''}</span>
      </div>

      {filtradas.length === 0 && (
        <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8', fontSize: 14 }}>
          No hay matrices registradas. Usa la pestaña "Generar con IA" para crear la primera.
        </div>
      )}

      {filtradas.map((m) => (
        <div key={m.id} style={{
          backgroundColor: '#fff', borderRadius: 12, marginBottom: 10,
          border: '1px solid #e2e8f0', overflow: 'hidden',
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        }}>
          {/* Cabecera de la fila */}
          <div style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>
                {m.area}
                {m.alerta_calama && <span style={{ marginLeft: 8, fontSize: 13 }}>☀️</span>}
              </div>
              <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                {m.cargo} · {m.actividad}
              </div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
                {m.hombres}H {m.mujeres}M{m.embarazadas > 0 ? ` ${m.embarazadas} emb.` : ''} · {new Date(m.created_at).toLocaleDateString('es-CL')}
              </div>
            </div>

            {/* Badges de riesgo */}
            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {m.criticos > 0 && badgeNivel('Crítico', m.criticos)}
              {m.altos > 0 && badgeNivel('Alto', m.altos)}
              {m.medios > 0 && badgeNivel('Medio', m.medios)}
              {m.bajos > 0 && badgeNivel('Bajo', m.bajos)}
            </div>

            {/* Badges extra */}
            <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
              {badgeEstado(m.estado)}
              {m.generado_por_ia && (
                <span style={{
                  padding: '3px 8px', borderRadius: 99, fontSize: 11, fontWeight: 700,
                  backgroundColor: '#f5f3ff', border: '1px solid #c4b5fd', color: '#7c3aed',
                }}>
                  ✨ IA
                </span>
              )}
            </div>

            {/* Acciones */}
            <div style={{ display: 'flex', gap: 6 }}>
              <button
                onClick={() => cargarPeligros(m.id)}
                style={{
                  padding: '6px 14px', borderRadius: 7, border: '1.5px solid #3b82f6',
                  backgroundColor: '#fff', color: '#3b82f6', fontSize: 12, fontWeight: 600, cursor: 'pointer',
                }}
              >
                {expandida === m.id ? '▲ Cerrar' : '▼ Ver peligros'}
              </button>
              <button
                onClick={() => eliminar(m.id)}
                style={{
                  padding: '6px 10px', borderRadius: 7, border: '1.5px solid #fca5a5',
                  backgroundColor: '#fff', color: '#dc2626', fontSize: 12, cursor: 'pointer',
                }}
                title="Eliminar"
              >
                🗑
              </button>
            </div>
          </div>

          {/* Tabla expandible de peligros */}
          {expandida === m.id && (
            <div style={{ padding: '0 18px 16px 18px', borderTop: '1px solid #f1f5f9' }}>
              {m.alerta_calama && (
                <div style={{
                  backgroundColor: '#fef9c3', border: '1px solid #fde047',
                  borderRadius: 8, padding: '8px 12px', margin: '10px 0', fontSize: 12, color: '#854d0e',
                }}>
                  ☀️ {m.alerta_calama}
                </div>
              )}
              <TablaIPER peligros={peligrosCache[m.id] || []} editable={false} />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

// ============================================================
// Tab 4 — Informes PDF/Excel (básico)
// ============================================================

function TabInformes() {
  const [matrices, setMatrices] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    fetch('/api/matriz-iper')
      .then((r) => r.json())
      .then((d) => { setMatrices(d); setCargando(false); })
      .catch(() => setCargando(false));
  }, []);

  const exportarCSV = async () => {
    const filas = [['ID', 'Área', 'Cargo', 'Actividad', 'Hombres', 'Mujeres', 'Estado', 'Total Peligros', 'Críticos', 'Altos', 'Generado IA', 'Fecha']];
    for (const m of matrices) {
      filas.push([
        m.id, m.area, m.cargo, m.actividad,
        m.hombres, m.mujeres, m.estado,
        m.total_peligros || 0, m.criticos || 0, m.altos || 0,
        m.generado_por_ia ? 'Sí' : 'No',
        new Date(m.created_at).toLocaleDateString('es-CL'),
      ]);
    }
    const csv = filas.map((f) => f.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MatrizIPER_Falabella_Calama_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (cargando) return <div style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>Cargando...</div>;

  return (
    <div>
      <div style={{
        backgroundColor: '#eff6ff', borderLeft: '4px solid #1e3a8a',
        borderRadius: 10, padding: '14px 18px', marginBottom: 20,
        fontSize: 13, color: '#1e3a8a', lineHeight: 1.7,
      }}>
        Exporta las matrices IPER para reportes DS N°44, auditorías ACHS/IST,
        o para compartir con la gerencia de tienda.
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* CSV */}
        <div style={{
          backgroundColor: '#fff', borderRadius: 12, padding: 20,
          border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          display: 'flex', flexDirection: 'column', gap: 12,
        }}>
          <div style={{ fontSize: 32, textAlign: 'center' }}>📊</div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#1e293b' }}>Exportar a Excel (CSV)</div>
            <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
              Resumen de {matrices.length} matrices con conteos de peligros por nivel de riesgo.
              Abrir con Excel para análisis avanzado.
            </div>
          </div>
          <button
            onClick={exportarCSV}
            style={{
              padding: '10px 20px', borderRadius: 8, border: 'none',
              backgroundColor: '#16a34a', color: '#fff',
              fontSize: 13, fontWeight: 700, cursor: 'pointer',
            }}
          >
            ⬇️ Descargar CSV
          </button>
        </div>

        {/* JSON */}
        <div style={{
          backgroundColor: '#fff', borderRadius: 12, padding: 20,
          border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
          display: 'flex', flexDirection: 'column', gap: 12,
        }}>
          <div style={{ fontSize: 32, textAlign: 'center' }}>🗂️</div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 15, fontWeight: 700, color: '#1e293b' }}>Exportar datos JSON</div>
            <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
              Descarga el JSON completo con todos los peligros, controles y normativa aplicable
              para integración con otros sistemas.
            </div>
          </div>
          <button
            onClick={() => {
              const blob = new Blob([JSON.stringify(matrices, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `MatrizIPER_Falabella_Calama_${new Date().toISOString().slice(0, 10)}.json`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            style={{
              padding: '10px 20px', borderRadius: 8, border: 'none',
              backgroundColor: '#7c3aed', color: '#fff',
              fontSize: 13, fontWeight: 700, cursor: 'pointer',
            }}
          >
            ⬇️ Descargar JSON
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// Página principal
// ============================================================

const TABS = [
  { id: 'listado', label: '📋 Listado', desc: 'Todas las matrices' },
  { id: 'generar', label: '✨ Generar con IA', desc: 'Nueva matriz DS N°44' },
  { id: 'dashboard', label: '📊 Dashboard', desc: 'Análisis de riesgos' },
  { id: 'procedimientos', label: '📄 Procedimientos', desc: 'PTS de la tienda' },
  { id: 'informes', label: '📄 Informes', desc: 'Exportar' },
];

// Estado del flujo de generación IA
// 'formulario' → 'generando' → 'resultado'
export default function GestionMatrizIPER() {
  const [tabActivo, setTabActivo] = useState('listado');
  const [faseIA, setFaseIA] = useState('formulario'); // formulario | generando | resultado
  const [datosForm, setDatosForm] = useState(null);
  const [resultadoIA, setResultadoIA] = useState(null);
  const [errorIA, setErrorIA] = useState(null);

  const iniciarGeneracion = async (datos) => {
    setDatosForm(datos);
    setFaseIA('generando');
    setErrorIA(null);
    try {
      const resultado = await generarIPERconIA(datos);
      setResultadoIA(resultado);
      setFaseIA('resultado');
    } catch (e) {
      setErrorIA(e.message);
      setFaseIA('formulario');
    }
  };

  const resetearIA = () => {
    setFaseIA('formulario');
    setDatosForm(null);
    setResultadoIA(null);
    setErrorIA(null);
  };

  const handleGuardado = () => {
    setFaseIA('formulario');
    setDatosForm(null);
    setResultadoIA(null);
    setTabActivo('listado');
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 16px 40px' }}>
      {/* Cabecera */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: '#1e293b', margin: 0 }}>
              🛡️ Matriz IPER
            </h1>
            <p style={{ fontSize: 13, color: '#64748b', margin: '4px 0 0 0' }}>
              Identificación de Peligros y Evaluación de Riesgos · DS N°44 · Ley 16.744
            </p>
          </div>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
            <span style={{
              padding: '5px 12px', borderRadius: 99, fontSize: 12, fontWeight: 700,
              backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', color: '#1e3a8a',
            }}>
              Empresa Retail Calama
            </span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: 2, marginBottom: 24,
        backgroundColor: '#f1f5f9', borderRadius: 12, padding: 4,
        flexWrap: 'wrap',
      }}>
        {TABS.map((tab) => {
          const activo = tabActivo === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setTabActivo(tab.id);
                if (tab.id === 'generar') resetearIA();
              }}
              style={{
                flex: 1, minWidth: 120, padding: '10px 14px', borderRadius: 9, border: 'none',
                backgroundColor: activo ? '#fff' : 'transparent',
                color: activo ? '#1e3a8a' : '#64748b',
                fontWeight: activo ? 700 : 500, fontSize: 13, cursor: 'pointer',
                boxShadow: activo ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                transition: 'all 0.15s ease',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
              }}
            >
              <span>{tab.label}</span>
              <span style={{ fontSize: 10, fontWeight: 400, opacity: 0.7 }}>{tab.desc}</span>
            </button>
          );
        })}
      </div>

      {/* Contenido */}
      <div style={{
        backgroundColor: '#fff', borderRadius: 14, padding: 24,
        border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
      }}>
        {tabActivo === 'listado' && <ListadoMatrices />}

        {tabActivo === 'generar' && (
          <>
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
            {faseIA === 'formulario' && <FormularioGeneracion onGenerar={iniciarGeneracion} />}
            {faseIA === 'generando' && <PantallaGenerando datos={datosForm} />}
            {faseIA === 'resultado' && resultadoIA && (
              <ResultadoGenerado
                resultado={resultadoIA}
                datosForm={datosForm}
                onGuardado={handleGuardado}
                onRegenerarIA={resetearIA}
              />
            )}
          </>
        )}

        {tabActivo === 'dashboard' && <DashboardRiesgos />}
        {tabActivo === 'procedimientos' && <GestionProcedimientos />}
        {tabActivo === 'informes' && <TabInformes />}
      </div>
    </div>
  );
}
