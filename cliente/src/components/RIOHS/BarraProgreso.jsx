export default function BarraProgreso({ valor, total, altura = 5, mostrarPorcentaje = true }) {
  const pct = total > 0 ? Math.round((valor / total) * 100) : 0;
  const color = pct >= 80 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444';

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{
        flex: 1, height: altura,
        backgroundColor: '#e2e8f0', borderRadius: 99, overflow: 'hidden',
      }}>
        <div style={{
          width: `${pct}%`, backgroundColor: color,
          height: '100%', borderRadius: 99,
          transition: 'width 0.3s ease',
        }} />
      </div>
      {mostrarPorcentaje && (
        <span style={{ fontSize: 11, fontWeight: 700, color, flexShrink: 0 }}>{pct}%</span>
      )}
    </div>
  );
}
