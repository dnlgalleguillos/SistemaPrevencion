import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const MESES = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

function diasHasta(fecha) {
  if (!fecha) return null;
  const diff = new Date(fecha) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function formatFecha(f) {
  if (!f) return '—';
  const [y, m, d] = f.split('-');
  return `${d}/${m}/${y}`;
}

function BarraProgreso({ pct }) {
  const color = pct >= 80 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444';
  return (
    <div style={{ marginTop: 6 }}>
      <div style={{ height: 7, backgroundColor: '#e2e8f0', borderRadius: 99, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${pct}%`, backgroundColor: color, borderRadius: 99, transition: 'width 0.6s ease' }} />
      </div>
      <div style={{ fontSize: 11, color, fontWeight: 700, marginTop: 3 }}>{pct}% cumplimiento</div>
    </div>
  );
}

export default function DashboardCPHS({ onVerActa }) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    fetch('/api/cphs/dashboard/resumen?año=2026')
      .then((r) => r.json())
      .then((d) => { setDatos(d); setCargando(false); })
      .catch(() => setCargando(false));
  }, []);

  if (cargando) return <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>Cargando dashboard...</div>;
  if (!datos) return null;

  const { reuniones, acuerdos, integrantes, ultimasActas } = datos;
  const diasProxima = diasHasta(reuniones.proximaReunion);

  const pieData = [
    { name: 'Implementados', value: acuerdos.implementados, color: '#22c55e' },
    { name: 'En proceso',    value: acuerdos.en_proceso,    color: '#f59e0b' },
    { name: 'Pendientes',    value: acuerdos.pendientes,    color: '#ef4444' },
    { name: 'Vencidos',      value: acuerdos.vencidos,      color: '#94a3b8' },
  ].filter((d) => d.value > 0);

  return (
    <div>
      {/* Banner informativo */}
      <div style={{
        backgroundColor: '#eff6ff', borderLeft: '4px solid #1e3a8a',
        borderRadius: 10, padding: '12px 18px', marginBottom: 20,
        fontSize: 13, color: '#1e3a8a', lineHeight: 1.7,
      }}>
        El Comité Paritario debe reunirse <strong>ordinariamente una vez al mes</strong> y{' '}
        <strong>extraordinariamente</strong> cuando ocurra un accidente grave o fatal.{' '}
        Ley 16.744 · DS N°54 actualizado por DS N°44 (2024)
      </div>

      {/* 4 KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 24 }}>
        {/* Reuniones */}
        <div style={{ backgroundColor: '#fff', borderRadius: 12, padding: 16, border: '1.5px solid #1e3a8a22', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#1e3a8a', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
            Reuniones del año
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, color: '#1e3a8a' }}>
            {reuniones.realizadas}<span style={{ fontSize: 14, color: '#94a3b8' }}>/{reuniones.obligatorias}</span>
          </div>
          <BarraProgreso pct={reuniones.porcentaje} />
        </div>

        {/* Acuerdos pendientes */}
        <div style={{
          backgroundColor: '#fff', borderRadius: 12, padding: 16,
          border: `1.5px solid ${acuerdos.pendientesUltimas3 > 3 ? '#f59e0b' : '#22c55e'}22`,
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
          animation: acuerdos.pendientesUltimas3 > 3 ? 'pulseBorder 2s ease-in-out infinite' : 'none',
        }}>
          <style>{`@keyframes pulseBorder { 0%,100%{box-shadow:0 0 0 0 rgba(245,158,11,0.3)} 50%{box-shadow:0 0 0 6px rgba(245,158,11,0.1)} }`}</style>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#b45309', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
            Acuerdos pendientes
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, color: '#b45309' }}>{acuerdos.pendientesUltimas3}</div>
          <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>De las últimas 3 actas</div>
        </div>

        {/* Próxima reunión */}
        <div style={{ backgroundColor: '#fff', borderRadius: 12, padding: 16, border: '1.5px solid #22c55e22', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#16a34a', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
            Próxima reunión
          </div>
          <div style={{ fontSize: 15, fontWeight: 800, color: '#16a34a' }}>{formatFecha(reuniones.proximaReunion)}</div>
          {diasProxima !== null && (
            <div style={{ fontSize: 12, color: diasProxima <= 7 ? '#dc2626' : '#64748b', marginTop: 4, fontWeight: diasProxima <= 7 ? 700 : 400 }}>
              {diasProxima > 0 ? `Faltan ${diasProxima} días` : diasProxima === 0 ? '¡Hoy!' : 'Fecha pasada'}
            </div>
          )}
          <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>Quórum requerido: 4/6</div>
        </div>

        {/* Integrantes */}
        <div style={{ backgroundColor: '#fff', borderRadius: 12, padding: 16, border: '1.5px solid #8b5cf622', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#7c3aed', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 6 }}>
            Integrantes activos
          </div>
          <div style={{ fontSize: 28, fontWeight: 800, color: '#7c3aed' }}>{integrantes.total}</div>
          <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 4 }}>
            🏢 Empresa: {integrantes.empresa} · 👷 Trabajadores: {integrantes.trabajadores}
          </div>
        </div>
      </div>

      {/* Calendario + Dona chart */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20, marginBottom: 24 }}>
        {/* Calendario 12 meses */}
        <div style={{ backgroundColor: '#fff', borderRadius: 12, padding: 18, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 14 }}>Calendario de reuniones 2026</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
            {MESES.map((mes, i) => {
              const num = i + 1;
              const infoMes = reuniones.porMes?.[num];
              const esHoy = new Date().getMonth() === i;
              let color, dot, etiqueta;
              if (infoMes?.estado === 'realizada') {
                color = '#f0fdf4'; dot = '#22c55e'; etiqueta = '✓ Realizada';
              } else if (num === new Date().getMonth() + 1) {
                color = '#eff6ff'; dot = '#3b82f6'; etiqueta = '• Programada';
              } else if (num <= new Date().getMonth() + 1) {
                color = '#fef2f2'; dot = '#ef4444'; etiqueta = '✗ No realizada';
              } else {
                color = '#f8fafc'; dot = '#cbd5e1'; etiqueta = '— Pendiente';
              }
              return (
                <div
                  key={mes}
                  onClick={() => { if (infoMes && onVerActa) onVerActa(num); }}
                  style={{
                    backgroundColor: color, borderRadius: 10, padding: '10px 6px', textAlign: 'center',
                    border: `1.5px solid ${dot}33`,
                    cursor: infoMes ? 'pointer' : 'default',
                    transition: 'transform 0.1s ease',
                  }}
                  onMouseEnter={(e) => { if (infoMes) e.currentTarget.style.transform = 'scale(1.03)'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; }}
                  title={etiqueta}
                >
                  <div style={{ fontSize: 16, marginBottom: 2 }}>
                    {infoMes?.estado === 'realizada' ? '✅' : num <= new Date().getMonth() + 1 ? '❌' : '⬜'}
                  </div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#1e293b' }}>{mes}</div>
                  {infoMes && <div style={{ fontSize: 9, color: dot, fontWeight: 600, marginTop: 2 }}>Acta N°{num}</div>}
                </div>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: 14, marginTop: 12, fontSize: 11, color: '#64748b' }}>
            {[['✅', '#22c55e', 'Realizada'], ['❌', '#ef4444', 'No realizada'], ['⬜', '#94a3b8', 'Pendiente']].map(([ico, c, label]) => (
              <span key={label} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <span>{ico}</span><span style={{ color: c, fontWeight: 600 }}>{label}</span>
              </span>
            ))}
          </div>
        </div>

        {/* Dona chart acuerdos */}
        <div style={{ backgroundColor: '#fff', borderRadius: 12, padding: 18, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 8 }}>Acuerdos por estado</div>
          <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 10 }}>Total: {acuerdos.total}</div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={75} paddingAngle={3} dataKey="value">
                {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip formatter={(v, n) => [`${v} acuerdos`, n]} contentStyle={{ fontSize: 11 }} />
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {[
              { label: 'Implementados', valor: acuerdos.implementados, color: '#22c55e' },
              { label: 'En proceso', valor: acuerdos.en_proceso, color: '#f59e0b' },
              { label: 'Pendientes', valor: acuerdos.pendientes, color: '#ef4444' },
              { label: 'Vencidos', valor: acuerdos.vencidos, color: '#94a3b8' },
            ].map(({ label, valor, color }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11 }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', backgroundColor: color, flexShrink: 0 }} />
                <span style={{ color: '#64748b', flex: 1 }}>{label}</span>
                <span style={{ fontWeight: 700, color }}>{valor}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Últimas 3 actas */}
      <div style={{ backgroundColor: '#fff', borderRadius: 12, padding: 18, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 14 }}>Últimas actas</div>
        {ultimasActas.map((a) => (
          <div key={a.id} style={{
            display: 'flex', alignItems: 'center', gap: 14,
            padding: '10px 0', borderBottom: '1px solid #f1f5f9',
            flexWrap: 'wrap',
          }}>
            <span style={{
              width: 36, height: 36, borderRadius: '50%',
              backgroundColor: '#eff6ff', color: '#1e3a8a',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 13, fontWeight: 800, flexShrink: 0,
            }}>
              {a.numero_acta}
            </span>
            <div style={{ flex: 1, minWidth: 140 }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>
                Acta N°{a.numero_acta} — {formatFecha(a.fecha_reunion)}
              </div>
              <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>
                {a.total_temas} temas · {a.total_acuerdos} acuerdos · Quórum: {a.quorum}/6
              </div>
            </div>
            <span style={{
              padding: '3px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700,
              backgroundColor: a.estado === 'completa' ? '#dcfce7' : '#fef9c3',
              color: a.estado === 'completa' ? '#16a34a' : '#ca8a04',
            }}>
              {a.estado === 'completa' ? '✓ Completa' : '✏ Borrador'}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
