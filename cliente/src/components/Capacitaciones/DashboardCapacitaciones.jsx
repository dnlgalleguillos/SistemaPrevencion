import { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const MESES_CORTO = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

function Card({ label, valor, sub, color }) {
  return (
    <div style={{
      backgroundColor: '#fff', borderRadius: 12, padding: '18px 20px',
      border: '1px solid #e2e8f0', boxShadow: '0 1px 4px rgba(0,0,0,0.06)',
      borderLeft: `4px solid ${color}`,
    }}>
      <p style={{ fontSize: 12, color: '#64748b', margin: '0 0 6px 0', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</p>
      <p style={{ fontSize: 28, fontWeight: 800, color: '#1e293b', margin: 0 }}>{valor}</p>
      {sub && <p style={{ fontSize: 12, color: '#94a3b8', margin: '4px 0 0 0' }}>{sub}</p>}
    </div>
  );
}

const TIPO_LABEL = { induccion:'Inducción', obligatoria:'Obligatoria', especifica:'Específica', charla:'Charla', taller:'Taller', simulacro:'Simulacro' };
const TIPO_COLOR = { induccion:'#3b82f6', obligatoria:'#f59e0b', especifica:'#10b981', charla:'#8b5cf6', taller:'#ef4444', simulacro:'#ec4899' };
const ESTADO_STYLE = {
  realizada:  { bg:'#dcfce7', text:'#15803d' },
  programada: { bg:'#dbeafe', text:'#1d4ed8' },
  cancelada:  { bg:'#fee2e2', text:'#dc2626' },
  postergada: { bg:'#fef3c7', text:'#92400e' },
};

function fmtFecha(iso) {
  if (!iso) return '-';
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('es-CL', { day:'2-digit', month:'short', year:'numeric' });
}

export default function DashboardCapacitaciones({ año = 2026 }) {
  const [datos, setDatos] = useState(null);

  useEffect(() => {
    fetch(`/api/capacitaciones/dashboard?año=${año}`)
      .then(r => r.json())
      .then(setDatos)
      .catch(() => {});
  }, [año]);

  if (!datos) return <div style={{ textAlign:'center', padding: 60, color:'#94a3b8' }}>Cargando dashboard...</div>;

  // Transformar porMes para recharts
  const dataMes = MESES_CORTO.map((nombre, i) => {
    const mes = i + 1;
    const row = { mes: nombre, realizadas: 0, programadas: 0 };
    datos.porMes.forEach(r => {
      if (r.mes === mes) {
        if (r.estado === 'realizada')  row.realizadas  = r.n;
        if (r.estado === 'programada') row.programadas = r.n;
      }
    });
    return row;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

      {/* KPIs */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 14 }}>
        <Card label="Total 2026"       valor={datos.total}           color="#1e3a8a" />
        <Card label="Realizadas"       valor={datos.realizadas}      color="#16a34a" sub={`${datos.cumplimiento}% cumplimiento`} />
        <Card label="Programadas"      valor={datos.programadas}     color="#3b82f6" />
        <Card label="Canceladas"       valor={datos.canceladas}      color="#dc2626" />
        <Card label="Horas totales"    valor={`${datos.horas}h`}     color="#8b5cf6" />
        <Card label="Participantes"    valor={datos.participantes}   color="#0891b2" sub="personas únicas" />
        <Card label="% Asistencia"     valor={`${datos.promedioAsistencia}%`} color="#f59e0b" sub="promedio" />
        {datos.promedioAprobacion !== null && (
          <Card label="% Aprobación"   valor={`${datos.promedioAprobacion}%`} color="#10b981" sub="evaluaciones" />
        )}
      </div>

      {/* Gráfico cumplimiento mensual */}
      <div style={{ backgroundColor:'#fff', borderRadius:12, padding:'20px 16px', border:'1px solid #e2e8f0' }}>
        <p style={{ fontSize:14, fontWeight:700, color:'#1e293b', margin:'0 0 16px 0' }}>
          Cumplimiento mensual 2026
        </p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={dataMes} margin={{ top: 0, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="mes" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="realizadas"  name="Realizadas"  fill="#16a34a" radius={[4,4,0,0]} />
            <Bar dataKey="programadas" name="Programadas" fill="#3b82f6" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Distribución por tipo y próximas */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>

        {/* Por tipo */}
        <div style={{ backgroundColor:'#fff', borderRadius:12, padding:20, border:'1px solid #e2e8f0' }}>
          <p style={{ fontSize:14, fontWeight:700, color:'#1e293b', margin:'0 0 14px 0' }}>Por tipo</p>
          {datos.porTipo.map(t => (
            <div key={t.tipo} style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
              <div style={{ width:10, height:10, borderRadius:'50%', backgroundColor: TIPO_COLOR[t.tipo] || '#94a3b8', flexShrink:0 }} />
              <span style={{ flex:1, fontSize:13, color:'#475569' }}>{TIPO_LABEL[t.tipo] || t.tipo}</span>
              <span style={{ fontSize:13, fontWeight:700, color:'#1e293b' }}>{t.n}</span>
            </div>
          ))}
        </div>

        {/* Próximas */}
        <div style={{ backgroundColor:'#fff', borderRadius:12, padding:20, border:'1px solid #e2e8f0' }}>
          <p style={{ fontSize:14, fontWeight:700, color:'#1e293b', margin:'0 0 14px 0' }}>Próximas capacitaciones</p>
          {datos.proximas.length === 0 && (
            <p style={{ fontSize:13, color:'#94a3b8' }}>Sin capacitaciones programadas</p>
          )}
          {datos.proximas.map(c => {
            const est = ESTADO_STYLE[c.estado] || {};
            return (
              <div key={c.id} style={{ display:'flex', flexDirection:'column', gap:2, marginBottom:12, paddingBottom:12, borderBottom:'1px solid #f1f5f9' }}>
                <span style={{ fontSize:13, fontWeight:600, color:'#1e293b', lineHeight:1.4 }}>{c.titulo}</span>
                <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                  <span style={{ fontSize:11, color:'#64748b' }}>{fmtFecha(c.fecha_programada)}</span>
                  {c.duracion_horas && <span style={{ fontSize:11, color:'#94a3b8' }}>· {c.duracion_horas}h</span>}
                  <span style={{ fontSize:10, fontWeight:700, padding:'1px 7px', borderRadius:99, backgroundColor: est.bg, color: est.text }}>
                    {c.estado}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
