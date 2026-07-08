const MESES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

// Calendario anual de vigilancia (simulado)
const CALENDARIO = {
  TMERT:   [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0],
  CEAL:    [0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  PREXOR:  [0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  MMC:     [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  UV:      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  PLANESI: [0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0], // 2 = condicional
};

const FILAS = [
  { key: 'TMERT',   label: 'TMERT-EESS' },
  { key: 'CEAL',    label: 'CEAL-SM' },
  { key: 'PREXOR',  label: 'PREXOR' },
  { key: 'MMC',     label: 'MMC' },
  { key: 'UV',      label: 'Radiación UV' },
  { key: 'PLANESI', label: 'PLANESI' },
];

function Celda({ valor }) {
  if (valor === 1) return (
    <td style={{ textAlign: 'center', padding: '8px 4px' }}>
      <span title="Realizado" style={{ color: '#16a34a', fontSize: 16 }}>✓</span>
    </td>
  );
  if (valor === 2) return (
    <td style={{ textAlign: 'center', padding: '8px 4px' }}>
      <span title="Condicional" style={{ color: '#94a3b8', fontSize: 14 }}>*</span>
    </td>
  );
  return <td style={{ textAlign: 'center', padding: '8px 4px', color: '#e5e7eb' }}>—</td>;
}

export default function CalendarioVigilancia() {
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ backgroundColor: '#f1f5f9' }}>
            <th style={{ padding: '10px 14px', textAlign: 'left', fontWeight: 600, color: '#374151', minWidth: 110 }}>
              Protocolo
            </th>
            {MESES.map((m) => (
              <th key={m} style={{ padding: '10px 6px', textAlign: 'center', fontWeight: 600, color: '#374151', minWidth: 44 }}>
                {m}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {FILAS.map((fila, i) => (
            <tr key={fila.key} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc', borderBottom: '1px solid #e5e7eb' }}>
              <td style={{ padding: '10px 14px', fontWeight: 600, color: '#1e3a8a' }}>
                {fila.label}
              </td>
              {CALENDARIO[fila.key].map((val, mi) => (
                <Celda key={mi} valor={val} />
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Leyenda */}
      <div style={{ display: 'flex', gap: 24, padding: '14px 4px', fontSize: 13, color: '#6b7280' }}>
        <span><span style={{ color: '#16a34a', fontWeight: 700 }}>✓</span> Realizado / aplicable</span>
        <span><span style={{ color: '#94a3b8', fontWeight: 700 }}>*</span> Condicional</span>
        <span>— No corresponde</span>
      </div>
    </div>
  );
}
