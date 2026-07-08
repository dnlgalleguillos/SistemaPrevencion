export default function ResumenCumplimiento({ items }) {
  const total = items.length;
  const vigentes = items.filter((i) => i.estado === 'vigente').length;
  const pendientes = items.filter((i) => i.estado === 'pendiente').length;
  const porcentaje = total > 0 ? Math.round((vigentes / total) * 100) : 0;

  const colorBarra = porcentaje >= 80 ? '#22c55e' : porcentaje >= 50 ? '#f59e0b' : '#ef4444';
  const colorPorcentaje = porcentaje >= 80 ? '#166534' : porcentaje >= 50 ? '#92400e' : '#991b1b';
  const bgCard = porcentaje >= 80 ? '#f0fdf4' : porcentaje >= 50 ? '#fefce8' : '#fff5f5';

  const hoy = new Date().toLocaleDateString('es-CL', { day: '2-digit', month: '2-digit', year: 'numeric' });

  return (
    <div style={{
      backgroundColor: bgCard,
      border: `1.5px solid ${colorBarra}`,
      borderRadius: 12,
      padding: '20px 24px',
      marginBottom: 24,
      display: 'flex',
      alignItems: 'center',
      gap: 32,
      flexWrap: 'wrap',
    }}>
      {/* Porcentaje grande */}
      <div style={{ textAlign: 'center', minWidth: 80 }}>
        <div style={{ fontSize: 48, fontWeight: 700, color: colorPorcentaje, lineHeight: 1 }}>
          {porcentaje}%
        </div>
        <div style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>cumplimiento</div>
      </div>

      {/* Barra + detalles */}
      <div style={{ flex: 1, minWidth: 200 }}>
        <div style={{ fontSize: 15, fontWeight: 700, color: '#1e3a8a', marginBottom: 10 }}>
          CUMPLIMIENTO RIOHS
        </div>

        {/* Barra de progreso */}
        <div style={{ backgroundColor: '#e2e8f0', borderRadius: 99, height: 12, marginBottom: 10, overflow: 'hidden' }}>
          <div style={{
            width: `${porcentaje}%`,
            backgroundColor: colorBarra,
            height: '100%',
            borderRadius: 99,
            transition: 'width 0.4s ease',
          }} />
        </div>

        <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', fontSize: 13 }}>
          <span style={{ color: '#166534', fontWeight: 600 }}>✅ {vigentes} vigentes</span>
          <span style={{ color: '#92400e', fontWeight: 600 }}>⏳ {pendientes} pendientes</span>
          <span style={{ color: '#6b7280' }}>{vigentes}/{total} ítems</span>
        </div>

        <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 6 }}>
          Última revisión: {hoy}
        </div>
      </div>
    </div>
  );
}
