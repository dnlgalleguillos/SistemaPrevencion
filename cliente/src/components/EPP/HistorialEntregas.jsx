const ESTADO_BADGE = {
  vigente:    { bg: '#dcfce7', color: '#166534' },
  por_vencer: { bg: '#ffedd5', color: '#9a3412' },
  vencido:    { bg: '#fee2e2', color: '#991b1b' },
};

export default function HistorialEntregas({ entregas }) {
  if (!entregas.length) {
    return <p style={{ color: '#6b7280', textAlign: 'center', padding: 32 }}>Sin registros de entregas.</p>;
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead>
          <tr style={{ backgroundColor: '#f1f5f9' }}>
            {['Fecha', 'Trabajador', 'RUT', 'EPP entregado', 'Talla', 'Próxima revisión', 'Estado'].map((h) => (
              <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600, color: '#374151', whiteSpace: 'nowrap' }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {entregas.map((e, i) => {
            const col = ESTADO_BADGE[e.estado] || ESTADO_BADGE.vigente;
            return (
              <tr key={e.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc', borderBottom: '1px solid #e5e7eb' }}>
                <td style={{ padding: '10px 12px', color: '#4b5563' }}>{e.fecha_entrega}</td>
                <td style={{ padding: '10px 12px', fontWeight: 500, color: '#1e3a8a' }}>{e.trabajador_nombre}</td>
                <td style={{ padding: '10px 12px', color: '#6b7280', fontFamily: 'monospace' }}>{e.trabajador_rut}</td>
                <td style={{ padding: '10px 12px', color: '#374151' }}>{e.epp_tipo}</td>
                <td style={{ padding: '10px 12px', color: '#6b7280' }}>{e.talla || '—'}</td>
                <td style={{ padding: '10px 12px', color: '#6b7280' }}>{e.fecha_proxima_revision || '—'}</td>
                <td style={{ padding: '10px 12px' }}>
                  <span style={{ backgroundColor: col.bg, color: col.color, padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, textTransform: 'capitalize' }}>
                    {e.estado.replace('_', ' ')}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
