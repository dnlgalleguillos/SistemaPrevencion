const ESTADO_COLORES = {
  ok:        { bg: '#dcfce7', color: '#166534', label: 'Disponible' },
  bajo:      { bg: '#fef9c3', color: '#854d0e', label: 'Stock bajo' },
  agotado:   { bg: '#fee2e2', color: '#991b1b', label: 'Agotado' },
  prox_vencer: { bg: '#ffedd5', color: '#9a3412', label: 'Próx. vencer' },
};

function estadoItem(item) {
  if (item.stock === 0) return 'agotado';
  if (item.stock <= 3) return 'bajo';
  if (
    item.fecha_vencimiento &&
    item.fecha_vencimiento !== 'N/A' &&
    new Date(item.fecha_vencimiento + '-01') <= new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
  ) return 'prox_vencer';
  return 'ok';
}

export default function InventarioEPP({ items }) {
  if (!items.length) {
    return <p style={{ color: '#6b7280', textAlign: 'center', padding: 32 }}>Sin items en inventario.</p>;
  }

  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead>
          <tr style={{ backgroundColor: '#f1f5f9' }}>
            {['Tipo de EPP', 'Descripción', 'Stock', 'Talla/Espec.', 'Vence (lote)', 'Estado', 'Nota'].map((h) => (
              <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 600, color: '#374151', whiteSpace: 'nowrap' }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => {
            const est = estadoItem(item);
            const col = ESTADO_COLORES[est];
            return (
              <tr key={item.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc', borderBottom: '1px solid #e5e7eb' }}>
                <td style={{ padding: '10px 12px', fontWeight: 600, color: '#1e3a8a' }}>
                  {item.tipo}
                  {item.es_obligatorio_calama ? (
                    <span style={{ marginLeft: 6, fontSize: 11, backgroundColor: '#fef3c7', color: '#92400e', padding: '2px 6px', borderRadius: 4 }}>
                      📍 Calama
                    </span>
                  ) : null}
                </td>
                <td style={{ padding: '10px 12px', color: '#4b5563' }}>{item.descripcion}</td>
                <td style={{ padding: '10px 12px', fontWeight: 700, color: item.stock === 0 ? '#dc2626' : '#1e3a8a' }}>
                  {item.stock}
                </td>
                <td style={{ padding: '10px 12px', color: '#6b7280' }}>{item.talla || '—'}</td>
                <td style={{ padding: '10px 12px', color: '#6b7280' }}>{item.fecha_vencimiento || '—'}</td>
                <td style={{ padding: '10px 12px' }}>
                  <span style={{ backgroundColor: col.bg, color: col.color, padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
                    {col.label}
                  </span>
                </td>
                <td style={{ padding: '10px 12px', color: '#6b7280', fontSize: 12 }}>{item.nota || '—'}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
