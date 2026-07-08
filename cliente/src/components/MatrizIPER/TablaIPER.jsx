import { useState } from 'react';

const COLORES = {
  Crítico: { bg: '#fef2f2', border: '#fca5a5', text: '#dc2626', badge: '#fee2e2' },
  Alto:    { bg: '#fff7ed', border: '#fdba74', text: '#ea580c', badge: '#ffedd5' },
  Medio:   { bg: '#fefce8', border: '#fde047', text: '#ca8a04', badge: '#fef9c3' },
  Bajo:    { bg: '#f0fdf4', border: '#86efac', text: '#16a34a', badge: '#dcfce7' },
};

const P_LABELS = { 1: 'Baja', 2: 'Media', 3: 'Alta' };
const C_LABELS = { 1: 'Leve', 2: 'Grave', 3: 'Fatal' };

function calcularNivel(p, c) {
  const nr = p * c;
  let clasificacion;
  if (nr === 9) clasificacion = 'Crítico';
  else if (nr >= 6) clasificacion = 'Alto';
  else if (nr >= 3) clasificacion = 'Medio';
  else clasificacion = 'Bajo';
  return { nivel_riesgo: nr, clasificacion };
}

function BadgeNivel({ clasificacion, nivel }) {
  const col = COLORES[clasificacion] || COLORES.Bajo;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '3px 10px', borderRadius: 99,
      backgroundColor: col.badge,
      border: `1.5px solid ${col.border}`,
      color: col.text, fontSize: 12, fontWeight: 800,
      whiteSpace: 'nowrap',
    }}>
      {nivel} — {clasificacion}
    </span>
  );
}

function SelectorPC({ valor, onChange, labels }) {
  return (
    <select
      value={valor}
      onChange={(e) => onChange(parseInt(e.target.value))}
      style={{
        padding: '4px 8px', borderRadius: 6, border: '1.5px solid #e2e8f0',
        fontSize: 13, backgroundColor: '#f8fafc', cursor: 'pointer', color: '#1e293b',
      }}
    >
      {[1, 2, 3].map((v) => (
        <option key={v} value={v}>{v} — {labels[v]}</option>
      ))}
    </select>
  );
}

function FilaPeligro({ peligro, indice, editable, onCambiar }) {
  const col = COLORES[peligro.clasificacion] || COLORES.Bajo;

  const cambiarPC = (campo, valor) => {
    const newP = campo === 'probabilidad' ? valor : peligro.probabilidad;
    const newC = campo === 'consecuencia' ? valor : peligro.consecuencia;
    const { nivel_riesgo, clasificacion } = calcularNivel(newP, newC);
    onCambiar(peligro.id ?? indice, {
      ...peligro,
      probabilidad: newP, probabilidad_label: P_LABELS[newP],
      consecuencia: newC, consecuencia_label: C_LABELS[newC],
      nivel_riesgo, clasificacion,
    });
  };

  return (
    <tr style={{ backgroundColor: col.bg, borderBottom: `1px solid ${col.border}` }}>
      {/* # */}
      <td style={{ padding: '10px 8px', textAlign: 'center', fontWeight: 700, fontSize: 12, color: '#64748b', verticalAlign: 'top' }}>
        {indice + 1}
      </td>

      {/* Peligro */}
      <td style={{ padding: '10px 12px', verticalAlign: 'top', minWidth: 180 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#7c3aed', marginBottom: 2, textTransform: 'uppercase' }}>
          {peligro.tipo_peligro}
        </div>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', marginBottom: 2 }}>
          {peligro.fuente_peligro}
        </div>
        <div style={{ fontSize: 12, color: '#64748b' }}>
          {peligro.riesgo_asociado}
        </div>
        {peligro.considera_genero && (
          <div style={{ marginTop: 4 }}>
            <span style={{
              fontSize: 11, padding: '2px 7px', borderRadius: 99,
              backgroundColor: '#fdf4ff', border: '1px solid #e9d5ff', color: '#7c3aed', fontWeight: 600,
            }}>
              ♀ Género DS N°44
            </span>
          </div>
        )}
      </td>

      {/* Personas */}
      <td style={{ padding: '10px 8px', fontSize: 12, color: '#4b5563', verticalAlign: 'top', minWidth: 120 }}>
        {peligro.personas_expuestas}
      </td>

      {/* P × C */}
      <td style={{ padding: '10px 8px', verticalAlign: 'top', textAlign: 'center' }}>
        {editable ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'center' }}>
            <SelectorPC valor={peligro.probabilidad} onChange={(v) => cambiarPC('probabilidad', v)} labels={P_LABELS} />
            <span style={{ fontSize: 11, color: '#94a3b8' }}>×</span>
            <SelectorPC valor={peligro.consecuencia} onChange={(v) => cambiarPC('consecuencia', v)} labels={C_LABELS} />
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, alignItems: 'center' }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>P={peligro.probabilidad}</span>
            <span style={{ fontSize: 11, color: '#94a3b8' }}>×</span>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>C={peligro.consecuencia}</span>
          </div>
        )}
        <div style={{ marginTop: 6 }}>
          <BadgeNivel clasificacion={peligro.clasificacion} nivel={peligro.nivel_riesgo} />
        </div>
      </td>

      {/* Controles */}
      <td style={{ padding: '10px 8px', verticalAlign: 'top', minWidth: 240 }}>
        {[
          { key: 'jerarquia_eliminar',    label: 'E',  color: '#16a34a', title: 'Eliminar' },
          { key: 'jerarquia_sustituir',   label: 'S',  color: '#059669', title: 'Sustituir' },
          { key: 'jerarquia_ingenieria',  label: 'I',  color: '#2563eb', title: 'Ingeniería' },
          { key: 'jerarquia_administrativo', label: 'A', color: '#7c3aed', title: 'Administrativo' },
          { key: 'jerarquia_epp',         label: 'EPP', color: '#b45309', title: 'EPP' },
        ].filter(({ key }) => peligro[key]).map(({ key, label, color, title }) => (
          <div key={key} style={{ display: 'flex', gap: 6, alignItems: 'flex-start', marginBottom: 4 }}>
            <span style={{
              flexShrink: 0, width: 22, height: 22, borderRadius: 4,
              backgroundColor: color, color: '#fff',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 9, fontWeight: 800,
            }} title={title}>
              {label}
            </span>
            <span style={{ fontSize: 12, color: '#374151', lineHeight: 1.4 }}>{peligro[key]}</span>
          </div>
        ))}
      </td>

      {/* Normativa / Plazo */}
      <td style={{ padding: '10px 8px', verticalAlign: 'top', minWidth: 120 }}>
        {peligro.normativa && (
          <div style={{ fontSize: 11, color: '#7c3aed', marginBottom: 4, fontWeight: 600 }}>
            {peligro.normativa}
          </div>
        )}
        <span style={{
          display: 'inline-block', padding: '3px 8px', borderRadius: 99,
          backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0',
          fontSize: 11, color: '#475569', fontWeight: 600,
        }}>
          {peligro.plazo_implementacion}
        </span>
        <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
          {peligro.responsable_sugerido}
        </div>
      </td>
    </tr>
  );
}

export default function TablaIPER({ peligros = [], editable = false, onCambiarPeligro }) {
  const criticos = peligros.filter((p) => p.clasificacion === 'Crítico').length;
  const altos    = peligros.filter((p) => p.clasificacion === 'Alto').length;
  const medios   = peligros.filter((p) => p.clasificacion === 'Medio').length;
  const bajos    = peligros.filter((p) => p.clasificacion === 'Bajo').length;

  return (
    <div>
      {/* Mini-resumen */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {[
          { label: 'Crítico', valor: criticos, col: COLORES.Crítico },
          { label: 'Alto',    valor: altos,    col: COLORES.Alto },
          { label: 'Medio',   valor: medios,   col: COLORES.Medio },
          { label: 'Bajo',    valor: bajos,    col: COLORES.Bajo },
        ].map(({ label, valor, col }) => (
          <div key={label} style={{
            padding: '6px 14px', borderRadius: 99,
            backgroundColor: col.badge, border: `1.5px solid ${col.border}`,
            display: 'flex', alignItems: 'center', gap: 6,
          }}>
            <span style={{ fontSize: 16, fontWeight: 800, color: col.text }}>{valor}</span>
            <span style={{ fontSize: 12, color: col.text, fontWeight: 600 }}>{label}</span>
          </div>
        ))}
        <div style={{ marginLeft: 'auto', fontSize: 12, color: '#94a3b8', alignSelf: 'center' }}>
          {peligros.length} peligros identificados
        </div>
      </div>

      {editable && (
        <div style={{
          backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 8,
          padding: '10px 14px', marginBottom: 14, fontSize: 13, color: '#1d4ed8',
        }}>
          ✏️ <strong>Modo edición:</strong> Puedes ajustar la Probabilidad (P) y Consecuencia (C)
          de cada peligro. El Nivel de Riesgo se recalcula automáticamente.
        </div>
      )}

      {/* Tabla scrollable */}
      <div style={{ overflowX: 'auto', borderRadius: 10, border: '1px solid #e2e8f0' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ backgroundColor: '#1e3a8a', color: '#fff' }}>
              <th style={{ padding: '10px 8px', textAlign: 'center', width: 32 }}>#</th>
              <th style={{ padding: '10px 12px', textAlign: 'left' }}>Peligro / Riesgo</th>
              <th style={{ padding: '10px 8px', textAlign: 'left' }}>Personas expuestas</th>
              <th style={{ padding: '10px 8px', textAlign: 'center', width: 140 }}>P × C = NR</th>
              <th style={{ padding: '10px 8px', textAlign: 'left' }}>Controles (Jerarquía)</th>
              <th style={{ padding: '10px 8px', textAlign: 'left', width: 140 }}>Normativa / Plazo</th>
            </tr>
          </thead>
          <tbody>
            {peligros.map((p, i) => (
              <FilaPeligro
                key={p.id ?? i}
                peligro={p}
                indice={i}
                editable={editable}
                onCambiar={onCambiarPeligro || (() => {})}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
