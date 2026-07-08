import { useEffect, useState } from 'react';

const NORMAS = [
  {
    codigo: '9001',
    nombre: 'Calidad',
    descripcion: 'ISO 9001:2015',
    color: '#1e3a8a',
    bg: '#eff6ff',
    border: '#bfdbfe',
    icono: '🏆',
    foco: 'Satisfacción del cliente y mejora continua de procesos',
    modulos: ['Contexto organizacional', 'Partes interesadas', 'Política de calidad', 'Procesos y KPI', 'No conformidades', 'Auditorías internas'],
    implementados: 6,
  },
  {
    codigo: '14001',
    nombre: 'Ambiental',
    descripcion: 'ISO 14001:2015',
    color: '#166534',
    bg: '#f0fdf4',
    border: '#bbf7d0',
    icono: '🌿',
    foco: 'Gestión ambiental y eficiencia de recursos en zona desértica',
    modulos: ['Contexto organizacional', 'Aspectos e impactos', 'Requisitos legales', 'Gestión de residuos', 'Consumo agua/energía', 'Emergencias ambientales'],
    implementados: 5,
  },
  {
    codigo: '45001',
    nombre: 'Seguridad y Salud',
    descripcion: 'ISO 45001:2018',
    color: '#92400e',
    bg: '#fffbeb',
    border: '#fde68a',
    icono: '🦺',
    foco: 'Prevención de riesgos y bienestar de los trabajadores',
    modulos: ['Contexto organizacional', 'Inspecciones SST', 'Gestión de accidentes', 'EPP y controles', 'Protocolos MINSAL', 'RIOHS y CPHS', 'Objetivos SST', 'Gestión contratistas'],
    implementados: 8,
  },
];

const FASES = [
  { num: 1, nombre: 'Contexto y Partes Interesadas', estado: 'completada', desc: 'Cláusula 4 — Base del SGI' },
  { num: 2, nombre: 'Requisitos Legales', estado: 'completada', desc: 'Cláusula 6.1 — Matriz legal' },
  { num: 3, nombre: 'Gestión Ambiental ISO 14001', estado: 'completada', desc: 'Cláusula 6.1.2 / 8.1 — Aspectos, residuos, consumos' },
  { num: 4, nombre: 'Gestión de Calidad ISO 9001', estado: 'completada', desc: 'Cláusula 4.4 / 9.1 / 9.1.2 / 10.2 — Procesos, KPI, satisfacción, CAPA' },
  { num: 5, nombre: 'Completar ISO 45001 SST', estado: 'completada', desc: 'Cláusula 6.2 / 8.1.4 — Objetivos SST y gestión de contratistas' },
  { num: 6, nombre: 'Auditorías y Revisión por la Dirección', estado: 'completada', desc: 'Cláusula 9.2 / 9.3 — Ciclo PDCA cerrado · SGI completo' },
];

export default function DashboardSGI({ resumen }) {
  const fodaMap = {};
  (resumen?.fodaPorTipo || []).forEach(({ tipo, total }) => { fodaMap[tipo] = total; });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* Banner SGI */}
      <div style={{
        background: 'linear-gradient(135deg, #1e3a8a 0%, #1e40af 50%, #1d4ed8 100%)',
        borderRadius: 14, padding: '24px 28px', color: '#fff',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16,
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>Sistema de Gestión Integrado — Empresa Retail Calama</h2>
          <p style={{ margin: '4px 0 0', opacity: 0.85, fontSize: 13 }}>
            ISO 9001:2015 · ISO 14001:2015 · ISO 45001:2018 · Desierto de Atacama, Región de Antofagasta
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {['ISO 9001', 'ISO 14001', 'ISO 45001'].map(n => (
            <span key={n} style={{
              backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 99,
              padding: '5px 12px', fontSize: 12, fontWeight: 700,
            }}>{n}</span>
          ))}
        </div>
      </div>

      {/* Tarjetas por norma */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        {NORMAS.map((n) => {
          const pct = Math.round((n.implementados / n.modulos.length) * 100);
          return (
            <div key={n.codigo} style={{
              backgroundColor: n.bg, border: `1.5px solid ${n.border}`,
              borderRadius: 14, padding: 20,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div>
                  <span style={{ fontSize: 24 }}>{n.icono}</span>
                  <p style={{ margin: '4px 0 0', fontSize: 11, color: n.color, fontWeight: 700, letterSpacing: 0.5 }}>
                    {n.descripcion}
                  </p>
                  <p style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>
                    Gestión de {n.nombre}
                  </p>
                </div>
                <span style={{
                  backgroundColor: n.color, color: '#fff', borderRadius: 99,
                  padding: '4px 10px', fontSize: 12, fontWeight: 700,
                }}>
                  {pct}%
                </span>
              </div>

              <p style={{ margin: '0 0 12px', fontSize: 12, color: '#475569', lineHeight: 1.5 }}>{n.foco}</p>

              {/* Barra de progreso */}
              <div style={{ backgroundColor: n.border, borderRadius: 99, height: 6, marginBottom: 12 }}>
                <div style={{
                  width: `${pct}%`, height: '100%', borderRadius: 99,
                  backgroundColor: n.color, transition: 'width 0.5s ease',
                }} />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {n.modulos.map((m, i) => (
                  <div key={m} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#475569' }}>
                    <span style={{ color: i < n.implementados ? '#16a34a' : '#cbd5e1', fontSize: 13 }}>
                      {i < n.implementados ? '✓' : '○'}
                    </span>
                    {m}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Métricas Fase 1 */}
      <div>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: '#64748b', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: 0.5 }}>
          Fase 1 — Contexto organizacional
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
          {[
            { label: 'Contexto SGI', valor: resumen?.tieneContexto ? '✓ Definido' : 'Pendiente', color: resumen?.tieneContexto ? '#16a34a' : '#dc2626' },
            { label: 'Partes Interesadas', valor: resumen?.totalPartes ?? 0, color: '#1e3a8a' },
            { label: 'Internas', valor: resumen?.piInterno ?? 0, color: '#1d4ed8' },
            { label: 'Externas', valor: resumen?.piExterno ?? 0, color: '#7c3aed' },
            { label: 'Items FODA', valor: resumen?.totalFoda ?? 0, color: '#0f766e' },
            { label: 'Fortalezas', valor: fodaMap['F'] ?? 0, color: '#16a34a' },
            { label: 'Oportunidades', valor: fodaMap['O'] ?? 0, color: '#2563eb' },
            { label: 'Debilidades', valor: fodaMap['D'] ?? 0, color: '#dc2626' },
            { label: 'Amenazas', valor: fodaMap['A'] ?? 0, color: '#d97706' },
          ].map((m) => (
            <div key={m.label} style={{
              backgroundColor: '#fff', border: '1px solid #e2e8f0',
              borderRadius: 10, padding: '12px 14px', textAlign: 'center',
            }}>
              <p style={{ margin: 0, fontSize: 19, fontWeight: 800, color: m.color }}>{m.valor}</p>
              <p style={{ margin: '2px 0 0', fontSize: 11, color: '#64748b' }}>{m.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Métricas Fase 2 */}
      {resumen?.totalRL > 0 && (
        <div>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: '#64748b', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: 0.5 }}>
            Fase 2 — Matriz de requisitos legales
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10 }}>
            {(() => {
              const rlMap = {};
              (resumen.rlPorEstado || []).forEach(({ estado, total }) => { rlMap[estado] = total; });
              const rlNorma = {};
              (resumen.rlPorNorma || []).forEach(({ norma_sgi, total }) => { rlNorma[norma_sgi] = total; });
              return [
                { label: 'Total requisitos', valor: resumen.totalRL, color: '#1e3a8a' },
                { label: 'Cumple', valor: rlMap['Cumple'] ?? 0, color: '#16a34a' },
                { label: 'Parcial', valor: rlMap['Parcial'] ?? 0, color: '#d97706' },
                { label: 'No Cumple', valor: rlMap['No Cumple'] ?? 0, color: '#dc2626' },
                { label: 'En revisión', valor: rlMap['En revisión'] ?? 0, color: '#6366f1' },
                { label: 'ISO 45001', valor: rlNorma['45001'] ?? 0, color: '#92400e' },
                { label: 'ISO 14001', valor: rlNorma['14001'] ?? 0, color: '#166534' },
                { label: 'ISO 9001', valor: rlNorma['9001'] ?? 0, color: '#1e3a8a' },
              ].map((m) => (
                <div key={m.label} style={{
                  backgroundColor: '#fff', border: '1px solid #e2e8f0',
                  borderRadius: 10, padding: '12px 14px', textAlign: 'center',
                }}>
                  <p style={{ margin: 0, fontSize: 19, fontWeight: 800, color: m.color }}>{m.valor}</p>
                  <p style={{ margin: '2px 0 0', fontSize: 11, color: '#64748b' }}>{m.label}</p>
                </div>
              ));
            })()}
          </div>
        </div>
      )}

      {/* Hoja de ruta */}
      <div>
        <h3 style={{ fontSize: 14, fontWeight: 700, color: '#64748b', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: 0.5 }}>
          Hoja de ruta de implementación SGI
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {FASES.map((f) => (
            <div key={f.num} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
              backgroundColor: f.estado === 'activa' ? '#eff6ff' : f.estado === 'completada' ? '#f0fdf4' : '#f8fafc',
              border: `1.5px solid ${f.estado === 'activa' ? '#bfdbfe' : f.estado === 'completada' ? '#bbf7d0' : '#e2e8f0'}`,
              borderRadius: 10,
            }}>
              <div style={{
                width: 28, height: 28, borderRadius: '50%', flexShrink: 0,
                backgroundColor: f.estado === 'activa' ? '#1e3a8a' : f.estado === 'completada' ? '#16a34a' : '#e2e8f0',
                color: f.estado === 'pendiente' ? '#94a3b8' : '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 12, fontWeight: 800,
              }}>
                {f.estado === 'activa' ? '▶' : f.estado === 'completada' ? '✓' : f.num}
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: f.estado === 'activa' ? '#1e3a8a' : f.estado === 'completada' ? '#166534' : '#475569' }}>
                  Fase {f.num}: {f.nombre}
                </p>
                <p style={{ margin: 0, fontSize: 11, color: '#94a3b8' }}>{f.desc}</p>
              </div>
              <span style={{
                padding: '3px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700,
                backgroundColor: f.estado === 'activa' ? '#1e3a8a' : f.estado === 'completada' ? '#16a34a' : '#e2e8f0',
                color: f.estado === 'pendiente' ? '#94a3b8' : '#fff',
              }}>
                {f.estado === 'activa' ? 'En curso' : f.estado === 'completada' ? 'Completada' : 'Pendiente'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
