import { useEffect, useState } from 'react';
import AspectosImpactos from './AspectosImpactos';
import GestionResiduos from './GestionResiduos';
import ConsumoRecursos from './ConsumoRecursos';

const TABS_AMB = [
  { id: 'dashboard', label: '🌿 Dashboard Ambiental', desc: 'Resumen ISO 14001' },
  { id: 'aspectos',  label: '🔬 Aspectos e Impactos', desc: 'Cláusula 6.1.2' },
  { id: 'residuos',  label: '♻ Gestión de Residuos',  desc: 'Cláusula 8.1' },
  { id: 'consumos',  label: '📊 Consumo de Recursos', desc: 'Agua · Energía · Gas' },
];

export default function GestionAmbiental() {
  const [tab, setTab] = useState('dashboard');
  const [datos, setDatos] = useState(null);

  useEffect(() => { cargarDatos(); }, [tab]);

  async function cargarDatos() {
    const [asp, res, con] = await Promise.all([
      fetch('/api/sgi/aspectos-impactos').then(r => r.json()),
      fetch('/api/sgi/residuos').then(r => r.json()),
      fetch('/api/sgi/consumos').then(r => r.json()),
    ]);
    setDatos({ asp, res, con });
  }

  return (
    <div>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        <div style={{ width: 40, height: 40, borderRadius: 10, backgroundColor: '#f0fdf4', border: '1.5px solid #bbf7d0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>🌿</div>
        <div>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: '#1e293b' }}>Gestión Ambiental — ISO 14001:2015</h3>
          <p style={{ margin: 0, fontSize: 12, color: '#64748b' }}>Fase 3 SGI · Mall Calama · Desierto de Atacama</p>
        </div>
      </div>

      {/* Sub-tabs */}
      <div style={{ display: 'flex', gap: 2, marginBottom: 20, backgroundColor: '#f0fdf4', borderRadius: 12, padding: 4, overflowX: 'auto' }}>
        {TABS_AMB.map((t) => {
          const activo = tab === t.id;
          return (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              flex: 1, minWidth: 130, padding: '9px 12px', borderRadius: 9, border: 'none',
              backgroundColor: activo ? '#fff' : 'transparent',
              color: activo ? '#166534' : '#64748b',
              fontWeight: activo ? 700 : 500, fontSize: 13, cursor: 'pointer',
              boxShadow: activo ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
              transition: 'all 0.15s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, whiteSpace: 'nowrap',
            }}>
              <span>{t.label}</span>
              <span style={{ fontSize: 10, fontWeight: 400, opacity: 0.7 }}>{t.desc}</span>
            </button>
          );
        })}
      </div>

      {tab === 'dashboard' && datos && <DashboardAmbiental datos={datos} />}
      {tab === 'aspectos'  && <AspectosImpactos />}
      {tab === 'residuos'  && <GestionResiduos />}
      {tab === 'consumos'  && <ConsumoRecursos />}
    </div>
  );
}

function DashboardAmbiental({ datos }) {
  const { asp, res, con } = datos;

  const aspectosSig = asp.filter(a => a.significativo === 1).length;
  const aspectosTotal = asp.length;

  // Residuos del último mes
  const meses = [...new Set(res.map(r => r.mes))].sort();
  const ultimoMes = meses[meses.length - 1];
  const resMes = res.filter(r => r.mes === ultimoMes);
  const totalKgMes = resMes.reduce((s, r) => s + r.cantidad_kg, 0);
  const kgReciclaje = resMes.filter(r => r.tipo_residuo === 'Reciclable').reduce((s, r) => s + r.cantidad_kg, 0);
  const pctRec = totalKgMes > 0 ? Math.round((kgReciclaje / totalKgMes) * 100) : 0;

  // Consumos del último mes registrado
  const ultimoMesCon = con.reduce((max, c) => c.mes > max ? c.mes : max, '');
  const conMes = con.filter(c => c.mes === ultimoMesCon);
  const agua = conMes.find(c => c.tipo === 'Agua');
  const elec = conMes.find(c => c.tipo === 'Electricidad');

  // Factores ambientales con más aspectos
  const factores = {};
  asp.forEach(a => { factores[a.factor_ambiental] = (factores[a.factor_ambiental] || 0) + 1; });
  const topFactores = Object.entries(factores).sort((a, b) => b[1] - a[1]);

  const FACTOR_ICO = { Agua: '💧', Aire: '💨', Suelo: '🌍', Energía: '⚡', Residuos: '🗑', Biodiversidad: '🌿', Comunidad: '🏘' };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Banner */}
      <div style={{
        background: 'linear-gradient(135deg, #166534 0%, #15803d 50%, #16a34a 100%)',
        borderRadius: 12, padding: '20px 24px', color: '#fff',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12,
      }}>
        <div>
          <h4 style={{ margin: 0, fontSize: 16, fontWeight: 800 }}>Sistema de Gestión Ambiental · ISO 14001:2015</h4>
          <p style={{ margin: '4px 0 0', opacity: 0.85, fontSize: 12 }}>
            Calama · Desierto de Atacama · Zona saturada PM10 · Escasez hídrica DGA
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {['Cláusula 6.1.2', 'Cláusula 8.1', 'ISO 14001'].map(b => (
            <span key={b} style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 99, padding: '4px 10px', fontSize: 11, fontWeight: 700 }}>{b}</span>
          ))}
        </div>
      </div>

      {/* KPIs principales */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12 }}>
        {[
          { label: 'Aspectos totales', valor: aspectosTotal, color: '#166534', bg: '#f0fdf4' },
          { label: 'Aspectos significativos', valor: aspectosSig, color: aspectosSig > 0 ? '#d97706' : '#16a34a', bg: aspectosSig > 0 ? '#fef3c7' : '#dcfce7' },
          { label: `Residuos ${ultimoMes || '—'}`, valor: totalKgMes > 0 ? `${(totalKgMes / 1000).toFixed(1)} t` : '—', color: '#475569', bg: '#f1f5f9' },
          { label: 'Tasa reciclaje', valor: `${pctRec}%`, color: pctRec >= 30 ? '#166534' : '#dc2626', bg: pctRec >= 30 ? '#dcfce7' : '#fee2e2' },
          { label: `Agua ${ultimoMesCon || '—'}`, valor: agua ? `${agua.valor.toLocaleString('es-CL')} m³` : '—', color: '#0ea5e9', bg: '#e0f2fe' },
          { label: `Electricidad ${ultimoMesCon || '—'}`, valor: elec ? `${(elec.valor / 1000).toFixed(0)} MWh` : '—', color: '#f59e0b', bg: '#fffbeb' },
        ].map(m => (
          <div key={m.label} style={{ backgroundColor: m.bg, borderRadius: 10, padding: '14px 16px', textAlign: 'center' }}>
            <p style={{ margin: 0, fontSize: 18, fontWeight: 800, color: m.color }}>{m.valor}</p>
            <p style={{ margin: '2px 0 0', fontSize: 11, color: '#64748b' }}>{m.label}</p>
          </div>
        ))}
      </div>

      {/* Dos columnas: aspectos por factor + alerta aspectos significativos */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>

        {/* Distribución por factor ambiental */}
        <div style={{ backgroundColor: '#f8fafc', borderRadius: 12, padding: 18, border: '1px solid #e2e8f0' }}>
          <p style={{ margin: '0 0 12px', fontSize: 12, fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: 0.5 }}>
            Aspectos por factor ambiental
          </p>
          {topFactores.map(([factor, n]) => (
            <div key={factor} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 16, width: 22 }}>{FACTOR_ICO[factor] || '🌍'}</span>
              <span style={{ fontSize: 12, color: '#475569', flex: 1 }}>{factor}</span>
              <div style={{ width: 80, height: 8, backgroundColor: '#e2e8f0', borderRadius: 99 }}>
                <div style={{ width: `${(n / aspectosTotal) * 100}%`, height: '100%', backgroundColor: '#16a34a', borderRadius: 99 }} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#166534', minWidth: 20, textAlign: 'right' }}>{n}</span>
            </div>
          ))}
        </div>

        {/* Top aspectos significativos */}
        <div style={{ backgroundColor: '#fffbeb', borderRadius: 12, padding: 18, border: '1px solid #fde68a' }}>
          <p style={{ margin: '0 0 12px', fontSize: 12, fontWeight: 700, color: '#92400e', textTransform: 'uppercase', letterSpacing: 0.5 }}>
            ⚠ Aspectos significativos (sig ≥ 9)
          </p>
          {asp.filter(a => a.significativo === 1).slice(0, 5).map(a => (
            <div key={a.id} style={{ marginBottom: 10, paddingBottom: 10, borderBottom: '1px solid #fde68a' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: '#1e293b', flex: 1, lineHeight: 1.4 }}>{a.aspecto}</p>
                <span style={{ marginLeft: 8, padding: '2px 8px', borderRadius: 99, fontSize: 11, fontWeight: 800, backgroundColor: a.significancia >= 15 ? '#fee2e2' : '#fef9c3', color: a.significancia >= 15 ? '#991b1b' : '#854d0e', flexShrink: 0 }}>
                  {a.significancia}
                </span>
              </div>
              <p style={{ margin: '2px 0 0', fontSize: 11, color: '#64748b' }}>{a.proceso}</p>
            </div>
          ))}
          {asp.filter(a => a.significativo === 1).length > 5 && (
            <p style={{ margin: 0, fontSize: 11, color: '#92400e' }}>
              +{asp.filter(a => a.significativo === 1).length - 5} aspectos significativos más
            </p>
          )}
        </div>
      </div>

      {/* Alertas críticas contexto Calama */}
      <div style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', borderRadius: 12, padding: 16 }}>
        <p style={{ margin: '0 0 10px', fontSize: 12, fontWeight: 700, color: '#991b1b' }}>
          🏜 Consideraciones ambientales críticas — Calama, Desierto de Atacama
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 8 }}>
          {[
            { icono: '💧', titulo: 'Escasez hídrica', desc: 'Calama está en zona de restricción DGA. Meta: -15% consumo agua anual.' },
            { icono: '🌫', titulo: 'Zona saturada PM10', desc: 'Declarada zona saturada por polvo. Control de polvo en estacionamiento obligatorio.' },
            { icono: '☀', titulo: 'Radiación UV extrema', desc: 'Mayor índice UV de Chile. Aspecto natural a incluir en la matriz.' },
            { icono: '☣', titulo: 'RESPEL', desc: 'Residuos peligrosos deben declararse en SINADER con manifiestos vigentes.' },
          ].map(a => (
            <div key={a.titulo} style={{ display: 'flex', gap: 8 }}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>{a.icono}</span>
              <div>
                <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: '#991b1b' }}>{a.titulo}</p>
                <p style={{ margin: 0, fontSize: 11, color: '#64748b', lineHeight: 1.4 }}>{a.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
