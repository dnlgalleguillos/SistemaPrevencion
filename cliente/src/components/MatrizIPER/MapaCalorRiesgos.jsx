const COLORES_CELDA = {
  '1-1': { bg: '#dcfce7', text: '#16a34a', label: 'Bajo', nr: 1 },
  '1-2': { bg: '#dcfce7', text: '#16a34a', label: 'Bajo', nr: 2 },
  '1-3': { bg: '#fef9c3', text: '#ca8a04', label: 'Medio', nr: 3 },
  '2-1': { bg: '#dcfce7', text: '#16a34a', label: 'Bajo', nr: 2 },
  '2-2': { bg: '#fef9c3', text: '#ca8a04', label: 'Medio', nr: 4 },
  '2-3': { bg: '#ffedd5', text: '#ea580c', label: 'Alto', nr: 6 },
  '3-1': { bg: '#fef9c3', text: '#ca8a04', label: 'Medio', nr: 3 },
  '3-2': { bg: '#ffedd5', text: '#ea580c', label: 'Alto', nr: 6 },
  '3-3': { bg: '#fef2f2', text: '#dc2626', label: 'Crítico', nr: 9 },
};

const P_LABELS = { 3: 'Alta (3)', 2: 'Media (2)', 1: 'Baja (1)' };
const C_LABELS = { 1: 'Leve (1)', 2: 'Grave (2)', 3: 'Fatal (3)' };

export default function MapaCalorRiesgos({ datos = [] }) {
  const contar = (p, c) => {
    const found = datos.find((d) => d.probabilidad === p && d.consecuencia === c);
    return found ? found.cantidad : 0;
  };

  return (
    <div>
      <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 12 }}>
        Mapa de Calor — Distribución P × C
      </div>

      {/* Etiqueta eje X */}
      <div style={{ paddingLeft: 70, marginBottom: 4 }}>
        <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, textAlign: 'center' }}>
          CONSECUENCIA →
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, paddingLeft: 4 }}>
          {[1, 2, 3].map((c) => (
            <div key={c} style={{ fontSize: 11, color: '#64748b', textAlign: 'center', fontWeight: 600 }}>
              {C_LABELS[c]}
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 4 }}>
        {/* Etiqueta eje Y */}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', width: 70, gap: 4 }}>
          {[3, 2, 1].map((p) => (
            <div key={p} style={{
              fontSize: 11, color: '#64748b', fontWeight: 600,
              textAlign: 'right', paddingRight: 6, lineHeight: 1.2,
              height: 70, display: 'flex', alignItems: 'center', justifyContent: 'flex-end',
            }}>
              {P_LABELS[p]}
            </div>
          ))}
          <div style={{ fontSize: 10, color: '#94a3b8', textAlign: 'center', transform: 'rotate(-90deg) translateX(-40px)', whiteSpace: 'nowrap', marginTop: -30 }}>
            ↑ PROB.
          </div>
        </div>

        {/* Grid 3×3 */}
        <div style={{ display: 'grid', gridTemplateRows: 'repeat(3, 70px)', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, flex: 1 }}>
          {[3, 2, 1].flatMap((p) =>
            [1, 2, 3].map((c) => {
              const key = `${p}-${c}`;
              const celda = COLORES_CELDA[key];
              const cantidad = contar(p, c);
              return (
                <div
                  key={key}
                  style={{
                    backgroundColor: celda.bg,
                    border: `2px solid ${celda.text}44`,
                    borderRadius: 8,
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center',
                    position: 'relative',
                  }}
                >
                  {/* NR badge */}
                  <div style={{
                    position: 'absolute', top: 4, left: 4,
                    fontSize: 10, fontWeight: 800, color: celda.text,
                    backgroundColor: celda.text + '18',
                    padding: '1px 5px', borderRadius: 4,
                  }}>
                    NR={celda.nr}
                  </div>

                  {/* Cantidad */}
                  <div style={{ fontSize: 24, fontWeight: 800, color: celda.text }}>
                    {cantidad}
                  </div>
                  <div style={{ fontSize: 10, color: celda.text, fontWeight: 600, opacity: 0.8 }}>
                    {celda.label}
                  </div>
                  {cantidad > 0 && (
                    <div style={{ fontSize: 9, color: celda.text, opacity: 0.65 }}>
                      peligros
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Leyenda */}
      <div style={{ display: 'flex', gap: 10, marginTop: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        {[
          { label: 'Bajo (1-2)', color: '#16a34a', bg: '#dcfce7' },
          { label: 'Medio (3-4)', color: '#ca8a04', bg: '#fef9c3' },
          { label: 'Alto (6)', color: '#ea580c', bg: '#ffedd5' },
          { label: 'Crítico (9)', color: '#dc2626', bg: '#fef2f2' },
        ].map(({ label, color, bg }) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11 }}>
            <div style={{ width: 14, height: 14, borderRadius: 3, backgroundColor: bg, border: `1.5px solid ${color}44` }} />
            <span style={{ color, fontWeight: 600 }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
