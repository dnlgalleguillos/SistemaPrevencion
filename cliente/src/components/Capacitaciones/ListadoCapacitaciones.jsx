import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Edit2 } from 'lucide-react';
import FormularioCapacitacion from './FormularioCapacitacion';
import DetalleCapacitacion from './DetalleCapacitacion';

const TIPO_LABEL = { induccion:'Inducción', obligatoria:'Obligatoria', especifica:'Específica', charla:'Charla', taller:'Taller', simulacro:'Simulacro' };
const TIPO_STYLE = {
  induccion:  { bg:'#dbeafe', text:'#1d4ed8' },
  obligatoria:{ bg:'#fef3c7', text:'#92400e' },
  especifica: { bg:'#dcfce7', text:'#15803d' },
  charla:     { bg:'#f3e8ff', text:'#6b21a8' },
  taller:     { bg:'#fee2e2', text:'#b91c1c' },
  simulacro:  { bg:'#fce7f3', text:'#9d174d' },
};
const ESTADO_STYLE = {
  realizada:  { bg:'#dcfce7', text:'#15803d' },
  programada: { bg:'#dbeafe', text:'#1d4ed8' },
  cancelada:  { bg:'#fee2e2', text:'#dc2626' },
  postergada: { bg:'#fef3c7', text:'#92400e' },
};
const MESES = ['','Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];

function fmtFecha(iso) {
  if (!iso) return '-';
  const d = new Date(iso + 'T12:00:00');
  return `${d.getDate().toString().padStart(2,'0')}/${(d.getMonth()+1).toString().padStart(2,'0')}/${d.getFullYear()}`;
}

function Chip({ value, styleMap, labelMap }) {
  const s = styleMap?.[value] || {};
  return (
    <span style={{ fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:99, backgroundColor:s.bg||'#f1f5f9', color:s.text||'#475569' }}>
      {labelMap?.[value] || value}
    </span>
  );
}

export default function ListadoCapacitaciones({ año = 2026 }) {
  const [caps, setCaps]         = useState([]);
  const [cargando, setCargando] = useState(true);
  const [filtroEstado, setFE]   = useState('todos');
  const [filtroTipo, setFT]     = useState('todos');
  const [busqueda, setBusqueda] = useState('');
  const [detalleId, setDetalleId] = useState(null);
  const [formulario, setFormulario] = useState(null); // null | { modo: 'nuevo' | 'editar', datos }
  const [eliminando, setEliminando] = useState(null);

  const cargar = useCallback(() => {
    setCargando(true);
    fetch(`/api/capacitaciones?año=${año}`)
      .then(r => r.json())
      .then(d => { setCaps(d); setCargando(false); })
      .catch(() => setCargando(false));
  }, [año]);

  useEffect(() => { cargar(); }, [cargar]);

  const eliminar = async (id) => {
    if (!confirm('¿Eliminar esta capacitación? Se eliminará también su registro de asistencia y evaluaciones.')) return;
    setEliminando(id);
    await fetch(`/api/capacitaciones/${id}`, { method:'DELETE' });
    setEliminando(null);
    if (detalleId === id) setDetalleId(null);
    cargar();
  };

  const abrirEditar = async (id) => {
    const r = await fetch(`/api/capacitaciones/${id}`);
    const datos = await r.json();
    setFormulario({ modo:'editar', datos });
    setDetalleId(null);
  };

  const filtrados = caps.filter(c => {
    if (filtroEstado !== 'todos' && c.estado !== filtroEstado) return false;
    if (filtroTipo !== 'todos' && c.tipo !== filtroTipo)       return false;
    if (busqueda && !`${c.titulo} ${c.relator} ${c.lugar}`.toLowerCase().includes(busqueda.toLowerCase())) return false;
    return true;
  });

  const totales = { total: caps.length, realizadas: caps.filter(c=>c.estado==='realizada').length, programadas: caps.filter(c=>c.estado==='programada').length };

  return (
    <>
      <div>
        {/* Barra superior */}
        <div style={{ display:'flex', gap:10, alignItems:'center', marginBottom:16, flexWrap:'wrap' }}>
          <input
            placeholder="Buscar por título, relator, lugar..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            style={{ flex:1, minWidth:200, padding:'8px 12px', borderRadius:8, border:'1px solid #cbd5e1', fontSize:13 }}
          />

          {/* Filtro estado */}
          <div style={{ display:'flex', gap:4 }}>
            {['todos','programada','realizada','cancelada'].map(e => (
              <button key={e} onClick={() => setFE(e)}
                style={{
                  padding:'6px 12px', borderRadius:8, border:'none', cursor:'pointer', fontSize:12, fontWeight:600,
                  backgroundColor: filtroEstado===e ? '#1e3a8a' : '#f1f5f9',
                  color: filtroEstado===e ? '#fff' : '#64748b',
                }}>
                {e==='todos' ? `Todos (${totales.total})` : e==='programada' ? `Programadas (${totales.programadas})` : e==='realizada' ? `Realizadas (${totales.realizadas})` : 'Canceladas'}
              </button>
            ))}
          </div>

          {/* Filtro tipo */}
          <select value={filtroTipo} onChange={e => setFT(e.target.value)}
            style={{ padding:'7px 10px', borderRadius:8, border:'1px solid #cbd5e1', fontSize:12, backgroundColor:'#fff', color:'#475569' }}>
            <option value="todos">Todos los tipos</option>
            {Object.keys(TIPO_LABEL).map(t => <option key={t} value={t}>{TIPO_LABEL[t]}</option>)}
          </select>

          <button
            onClick={() => setFormulario({ modo:'nuevo', datos: null })}
            style={{ display:'flex', alignItems:'center', gap:6, padding:'8px 16px', borderRadius:8,
              border:'none', backgroundColor:'#1e3a8a', color:'#fff', fontSize:13, fontWeight:700, cursor:'pointer', whiteSpace:'nowrap' }}>
            <Plus size={15} /> Nueva
          </button>
        </div>

        {/* Tabla */}
        {cargando ? (
          <div style={{ textAlign:'center', padding:60, color:'#94a3b8' }}>Cargando...</div>
        ) : (
          <div style={{ overflowX:'auto' }}>
            <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
              <thead>
                <tr style={{ backgroundColor:'#f8fafc' }}>
                  {['Mes','Fecha','Título','Tipo','Relator','Horas','Asistentes','Estado','Acciones'].map(h => (
                    <th key={h} style={{ padding:'9px 12px', textAlign:'left', color:'#64748b', fontWeight:600, fontSize:11,
                      textTransform:'uppercase', letterSpacing:'0.04em', borderBottom:'1px solid #e2e8f0', whiteSpace:'nowrap' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtrados.map((c, idx) => (
                  <tr
                    key={c.id}
                    onClick={() => setDetalleId(c.id)}
                    style={{
                      backgroundColor: detalleId === c.id ? '#eff6ff' : idx%2===0 ? '#fff' : '#fafafa',
                      cursor:'pointer',
                      transition:'background 0.1s',
                    }}
                    onMouseEnter={e => { if (detalleId !== c.id) e.currentTarget.style.backgroundColor = '#f8fafc'; }}
                    onMouseLeave={e => { if (detalleId !== c.id) e.currentTarget.style.backgroundColor = idx%2===0 ? '#fff' : '#fafafa'; }}
                  >
                    <td style={{ padding:'10px 12px', color:'#64748b', borderBottom:'1px solid #f1f5f9', fontWeight:600 }}>{MESES[c.mes]}</td>
                    <td style={{ padding:'10px 12px', color:'#475569', borderBottom:'1px solid #f1f5f9', whiteSpace:'nowrap' }}>{fmtFecha(c.fecha_programada)}</td>
                    <td style={{ padding:'10px 12px', color:'#1e293b', borderBottom:'1px solid #f1f5f9', maxWidth:240 }}>
                      <span style={{ fontWeight:600, display:'block', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{c.titulo}</span>
                    </td>
                    <td style={{ padding:'10px 12px', borderBottom:'1px solid #f1f5f9' }}>
                      <Chip value={c.tipo} styleMap={TIPO_STYLE} labelMap={TIPO_LABEL} />
                    </td>
                    <td style={{ padding:'10px 12px', color:'#475569', borderBottom:'1px solid #f1f5f9', whiteSpace:'nowrap' }}>{c.relator || '-'}</td>
                    <td style={{ padding:'10px 12px', color:'#475569', borderBottom:'1px solid #f1f5f9', textAlign:'center' }}>
                      {c.duracion_horas ? `${c.duracion_horas}h` : '-'}
                    </td>
                    <td style={{ padding:'10px 12px', borderBottom:'1px solid #f1f5f9', textAlign:'center' }}>
                      {c.total_inscritos > 0
                        ? <span style={{ fontWeight:700, color:'#1e3a8a' }}>{c.total_presentes}/{c.total_inscritos}</span>
                        : <span style={{ color:'#cbd5e1' }}>—</span>
                      }
                    </td>
                    <td style={{ padding:'10px 12px', borderBottom:'1px solid #f1f5f9' }}>
                      <Chip value={c.estado} styleMap={ESTADO_STYLE} labelMap={{ realizada:'Realizada', programada:'Programada', cancelada:'Cancelada', postergada:'Postergada' }} />
                    </td>
                    <td style={{ padding:'10px 12px', borderBottom:'1px solid #f1f5f9' }}>
                      <div style={{ display:'flex', gap:6 }} onClick={e => e.stopPropagation()}>
                        <button onClick={() => abrirEditar(c.id)} title="Editar"
                          style={{ padding:'5px 8px', borderRadius:6, border:'1px solid #e2e8f0', backgroundColor:'#fff', cursor:'pointer' }}>
                          <Edit2 size={12} color="#475569" />
                        </button>
                        <button onClick={() => eliminar(c.id)} disabled={eliminando===c.id} title="Eliminar"
                          style={{ padding:'5px 8px', borderRadius:6, border:'1px solid #fee2e2', backgroundColor:'#fff', cursor:'pointer' }}>
                          <Trash2 size={12} color="#dc2626" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtrados.length === 0 && (
                  <tr><td colSpan={9} style={{ textAlign:'center', padding:40, color:'#94a3b8' }}>Sin resultados para los filtros seleccionados</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Panel detalle */}
      {detalleId && (
        <DetalleCapacitacion
          capId={detalleId}
          onCerrar={() => setDetalleId(null)}
          onEditar={() => abrirEditar(detalleId)}
        />
      )}

      {/* Formulario crear/editar */}
      {formulario && (
        <FormularioCapacitacion
          inicial={formulario.datos}
          onGuardar={() => { setFormulario(null); cargar(); }}
          onCerrar={() => setFormulario(null)}
        />
      )}
    </>
  );
}
