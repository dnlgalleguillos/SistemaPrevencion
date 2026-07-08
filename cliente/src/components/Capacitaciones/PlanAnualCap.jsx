import { useState, useEffect } from 'react';

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

const ESTADO_DOT = {
  realizada:  '#16a34a',
  programada: '#3b82f6',
  cancelada:  '#dc2626',
  postergada: '#f59e0b',
};
const ESTADO_BG = {
  realizada:  '#dcfce7',
  programada: '#eff6ff',
  cancelada:  '#fee2e2',
  postergada: '#fef9c3',
};

function fmtFecha(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00');
  return `${d.getDate().toString().padStart(2,'0')}/${(d.getMonth()+1).toString().padStart(2,'0')}`;
}

export default function PlanAnualCap({ onVerDetalle }) {
  const [año, setAño] = useState(2026);
  const [caps, setCaps] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    setCargando(true);
    fetch(`/api/capacitaciones/plan/${año}`)
      .then(r => r.json())
      .then(d => { setCaps(d); setCargando(false); })
      .catch(() => setCargando(false));
  }, [año]);

  const porMes = {};
  caps.forEach(c => {
    if (!porMes[c.mes]) porMes[c.mes] = [];
    porMes[c.mes].push(c);
  });

  const realizadas  = caps.filter(c => c.estado === 'realizada').length;
  const programadas = caps.filter(c => c.estado === 'programada').length;
  const total       = caps.length;

  return (
    <div>
      {/* Controles */}
      <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:20, flexWrap:'wrap' }}>
        <div style={{ display:'flex', alignItems:'center', gap:8 }}>
          <label style={{ fontSize:13, color:'#64748b', fontWeight:600 }}>Año:</label>
          <select
            value={año}
            onChange={e => setAño(parseInt(e.target.value))}
            style={{ padding:'6px 12px', borderRadius:8, border:'1px solid #cbd5e1', fontSize:13, color:'#1e293b' }}
          >
            {[2025,2026,2027].map(y => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div style={{ display:'flex', gap:12, flexWrap:'wrap' }}>
          {Object.entries(ESTADO_DOT).map(([est, color]) => (
            <div key={est} style={{ display:'flex', alignItems:'center', gap:6 }}>
              <div style={{ width:10, height:10, borderRadius:'50%', backgroundColor:color }} />
              <span style={{ fontSize:12, color:'#64748b', textTransform:'capitalize' }}>{est}</span>
            </div>
          ))}
        </div>
        <div style={{ marginLeft:'auto', fontSize:12, color:'#64748b' }}>
          {realizadas}/{total} realizadas
          <span style={{ margin:'0 6px', color:'#cbd5e1' }}>|</span>
          {total > 0 ? Math.round(realizadas/total*100) : 0}% cumplimiento
        </div>
      </div>

      {cargando && <div style={{ textAlign:'center', padding:60, color:'#94a3b8' }}>Cargando plan...</div>}

      {!cargando && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:14 }}>
          {MESES.map((nombre, i) => {
            const mes = i + 1;
            const items = porMes[mes] || [];
            const tieneReal = items.some(c => c.estado === 'realizada');
            const tieneProx = items.some(c => c.estado === 'programada');
            return (
              <div key={mes} style={{
                backgroundColor: '#fff', borderRadius: 12, padding: 14,
                border: `1px solid ${tieneReal ? '#bbf7d0' : tieneProx ? '#bfdbfe' : '#e2e8f0'}`,
                minHeight: 120,
              }}>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
                  <span style={{ fontSize:13, fontWeight:700, color:'#1e293b' }}>{nombre}</span>
                  {items.length > 0 && (
                    <span style={{
                      fontSize:10, fontWeight:700, padding:'2px 8px', borderRadius:99,
                      backgroundColor: tieneReal ? '#dcfce7' : '#eff6ff',
                      color: tieneReal ? '#15803d' : '#1d4ed8',
                    }}>{items.length} cap{items.length > 1 ? 's' : '.'}</span>
                  )}
                </div>

                {items.length === 0 ? (
                  <p style={{ fontSize:11, color:'#cbd5e1', margin:0 }}>Sin actividades</p>
                ) : (
                  <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                    {items.map(c => (
                      <div
                        key={c.id}
                        onClick={() => onVerDetalle && onVerDetalle(c.id)}
                        style={{
                          display:'flex', alignItems:'flex-start', gap:7, cursor: onVerDetalle ? 'pointer' : 'default',
                          padding:'6px 8px', borderRadius:8, backgroundColor: ESTADO_BG[c.estado],
                        }}
                      >
                        <div style={{ width:8, height:8, borderRadius:'50%', backgroundColor: ESTADO_DOT[c.estado], flexShrink:0, marginTop:3 }} />
                        <div style={{ flex:1, minWidth:0 }}>
                          <p style={{ fontSize:11, fontWeight:600, color:'#1e293b', margin:'0 0 2px', lineHeight:1.3,
                            overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>
                            {c.titulo}
                          </p>
                          <p style={{ fontSize:10, color:'#64748b', margin:0 }}>
                            {fmtFecha(c.fecha_programada)}{c.duracion_horas ? ` · ${c.duracion_horas}h` : ''}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
