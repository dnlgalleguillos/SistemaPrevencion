import { useState, useEffect, useCallback } from 'react';
import { X, Download, Save, CheckSquare } from 'lucide-react';
import { generarCertificadoPDF } from '../../utils/generarCertificadoPDF';

const TIPO_LABEL   = { induccion:'Inducción', obligatoria:'Obligatoria', especifica:'Específica', charla:'Charla', taller:'Taller', simulacro:'Simulacro' };
const ESTADO_STYLE = { realizada:{bg:'#dcfce7',text:'#15803d'}, programada:{bg:'#dbeafe',text:'#1d4ed8'}, cancelada:{bg:'#fee2e2',text:'#dc2626'}, postergada:{bg:'#fef3c7',text:'#92400e'} };

function fmtFecha(iso) {
  if (!iso) return '-';
  const d = new Date(iso + 'T12:00:00');
  return d.toLocaleDateString('es-CL', { day:'2-digit', month:'long', year:'numeric' });
}

function Badge({ value, map, styleMap }) {
  const style = styleMap?.[value] || {};
  return (
    <span style={{
      display:'inline-block', fontSize:11, fontWeight:700, padding:'2px 10px', borderRadius:99,
      backgroundColor: style.bg || '#f1f5f9', color: style.text || '#475569',
    }}>
      {map?.[value] || value}
    </span>
  );
}

// ── Sub-tab: Asistencia ────────────────────────────────────
function TabAsistencia({ capId, capEstado }) {
  const [lista, setLista]       = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [guardado, setGuardado] = useState(false);

  const cargar = useCallback(() => {
    setCargando(true);
    fetch(`/api/capacitaciones/${capId}/asistencia`)
      .then(r => r.json()).then(d => { setLista(d); setCargando(false); }).catch(() => setCargando(false));
  }, [capId]);

  useEffect(() => { cargar(); }, [cargar]);

  const toggle = (id) => {
    setLista(prev => prev.map(p => p.id === id ? { ...p, asistio: !p.asistio } : p));
  };

  const guardar = async () => {
    setGuardando(true);
    const body = { asistencia: lista.map(p => ({ participante_id: p.id, asistio: p.asistio, observaciones_asistencia: p.observaciones_asistencia || '' })) };
    await fetch(`/api/capacitaciones/${capId}/asistencia`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
    setGuardando(false);
    setGuardado(true);
    setTimeout(() => setGuardado(false), 2000);
  };

  const presentes = lista.filter(p => p.asistio).length;

  if (cargando) return <div style={{ textAlign:'center', padding:32, color:'#94a3b8' }}>Cargando...</div>;

  return (
    <div>
      {/* Resumen */}
      <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:16, padding:'12px 16px', borderRadius:10, backgroundColor:'#eff6ff' }}>
        <div>
          <span style={{ fontSize:22, fontWeight:800, color:'#1e3a8a' }}>{presentes}</span>
          <span style={{ fontSize:13, color:'#64748b' }}> / {lista.length} presentes</span>
        </div>
        <div style={{ flex:1, height:8, borderRadius:4, backgroundColor:'#bfdbfe', overflow:'hidden' }}>
          <div style={{ height:'100%', borderRadius:4, backgroundColor:'#1d4ed8', width: lista.length > 0 ? `${(presentes/lista.length)*100}%` : '0%', transition:'width 0.3s' }} />
        </div>
        <span style={{ fontSize:13, fontWeight:700, color:'#1d4ed8' }}>{lista.length > 0 ? Math.round((presentes/lista.length)*100) : 0}%</span>
        <button
          onClick={guardar}
          disabled={guardando || capEstado !== 'realizada'}
          title={capEstado !== 'realizada' ? 'Solo disponible para capacitaciones realizadas' : ''}
          style={{
            display:'flex', alignItems:'center', gap:6, padding:'7px 14px', borderRadius:8, border:'none',
            backgroundColor: guardado ? '#16a34a' : capEstado === 'realizada' ? '#1e3a8a' : '#94a3b8',
            color:'#fff', fontSize:12, fontWeight:700, cursor: capEstado === 'realizada' ? 'pointer' : 'not-allowed',
          }}
        >
          <Save size={13} /> {guardado ? '¡Guardado!' : guardando ? 'Guardando...' : 'Guardar'}
        </button>
      </div>

      {/* Tabla */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px, 1fr))', gap:8 }}>
        {lista.map(p => (
          <div
            key={p.id}
            onClick={() => capEstado === 'realizada' && toggle(p.id)}
            style={{
              display:'flex', alignItems:'center', gap:10, padding:'10px 12px', borderRadius:10,
              border: `1px solid ${p.asistio ? '#bbf7d0' : '#e2e8f0'}`,
              backgroundColor: p.asistio ? '#f0fdf4' : '#fff',
              cursor: capEstado === 'realizada' ? 'pointer' : 'default',
              transition: 'all 0.15s',
            }}
          >
            <div style={{
              width:20, height:20, borderRadius:4, flexShrink:0,
              backgroundColor: p.asistio ? '#16a34a' : '#e2e8f0',
              display:'flex', alignItems:'center', justifyContent:'center',
            }}>
              {p.asistio && <CheckSquare size={14} color="#fff" />}
            </div>
            <div style={{ flex:1, minWidth:0 }}>
              <p style={{ fontSize:12, fontWeight:600, color:'#1e293b', margin:0, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{p.nombre}</p>
              <p style={{ fontSize:11, color:'#94a3b8', margin:0 }}>{p.cargo || ''}</p>
            </div>
          </div>
        ))}
      </div>

      {capEstado !== 'realizada' && (
        <p style={{ fontSize:12, color:'#94a3b8', marginTop:12, textAlign:'center' }}>
          El registro de asistencia solo está disponible cuando el estado es «Realizada».
        </p>
      )}
    </div>
  );
}

// ── Sub-tab: Evaluaciones ──────────────────────────────────
function TabEvaluaciones({ capId, capacitacion }) {
  const [lista, setLista]     = useState([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [guardado, setGuardado] = useState(false);

  const cargar = useCallback(() => {
    setCargando(true);
    fetch(`/api/capacitaciones/${capId}/evaluaciones`)
      .then(r => r.json()).then(d => { setLista(d); setCargando(false); }).catch(() => setCargando(false));
  }, [capId]);

  useEffect(() => { cargar(); }, [cargar]);

  const setNota = (participante_id, nota) => {
    setLista(prev => prev.map(p =>
      p.participante_id === participante_id
        ? { ...p, nota: nota === '' ? null : nota, aprobado: nota === '' ? null : parseInt(nota) >= 60 ? 1 : 0 }
        : p
    ));
  };

  const guardar = async () => {
    setGuardando(true);
    const body = { evaluaciones: lista.map(p => ({ participante_id: p.participante_id, nota: p.nota, observaciones_eval: p.observaciones_eval })) };
    await fetch(`/api/capacitaciones/${capId}/evaluaciones`, { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
    setGuardando(false);
    setGuardado(true);
    setTimeout(() => setGuardado(false), 2000);
    cargar();
  };

  const aprobados = lista.filter(p => p.aprobado === 1).length;
  const conNota   = lista.filter(p => p.nota !== null).length;

  if (cargando) return <div style={{ textAlign:'center', padding:32, color:'#94a3b8' }}>Cargando...</div>;

  if (lista.length === 0) return (
    <div style={{ textAlign:'center', padding:40, color:'#94a3b8' }}>
      <p style={{ margin:0 }}>No hay asistentes registrados para esta capacitación.</p>
      <p style={{ fontSize:12, margin:'8px 0 0' }}>Registra la asistencia primero en la pestaña "Asistencia".</p>
    </div>
  );

  return (
    <div>
      {/* Resumen */}
      <div style={{ display:'flex', alignItems:'center', gap:20, marginBottom:16, padding:'12px 16px', borderRadius:10, backgroundColor:'#f0fdf4' }}>
        <div>
          <span style={{ fontSize:22, fontWeight:800, color:'#15803d' }}>{aprobados}</span>
          <span style={{ fontSize:13, color:'#64748b' }}> / {conNota} aprobados</span>
        </div>
        {conNota > 0 && (
          <span style={{ fontSize:13, fontWeight:700, color:'#15803d' }}>
            {Math.round((aprobados/conNota)*100)}% aprobación
          </span>
        )}
        <div style={{ marginLeft:'auto', display:'flex', gap:8 }}>
          <button onClick={guardar} disabled={guardando}
            style={{ display:'flex', alignItems:'center', gap:6, padding:'7px 14px', borderRadius:8, border:'none',
              backgroundColor: guardado ? '#16a34a' : '#1e3a8a', color:'#fff', fontSize:12, fontWeight:700, cursor:'pointer' }}>
            <Save size={13} /> {guardado ? '¡Guardado!' : guardando ? 'Guardando...' : 'Guardar notas'}
          </button>
        </div>
      </div>

      {/* Tabla notas */}
      <div style={{ overflowX:'auto' }}>
        <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
          <thead>
            <tr style={{ backgroundColor:'#f8fafc' }}>
              {['Participante','RUT','Cargo','Nota (0-100)','Estado','Certificado'].map(h => (
                <th key={h} style={{ padding:'9px 12px', textAlign:'left', color:'#64748b', fontWeight:600, fontSize:11,
                  textTransform:'uppercase', borderBottom:'1px solid #e2e8f0', whiteSpace:'nowrap' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lista.map((p, idx) => {
              const aprobado = p.nota !== null ? parseInt(p.nota) >= 60 : null;
              return (
                <tr key={p.participante_id} style={{ backgroundColor: idx%2===0 ? '#fff' : '#fafafa' }}>
                  <td style={{ padding:'9px 12px', fontWeight:600, color:'#1e293b', borderBottom:'1px solid #f1f5f9' }}>{p.nombre}</td>
                  <td style={{ padding:'9px 12px', color:'#475569', borderBottom:'1px solid #f1f5f9', whiteSpace:'nowrap' }}>{p.rut}</td>
                  <td style={{ padding:'9px 12px', color:'#475569', borderBottom:'1px solid #f1f5f9' }}>{p.cargo || '-'}</td>
                  <td style={{ padding:'9px 12px', borderBottom:'1px solid #f1f5f9' }}>
                    <input
                      type="number" min={0} max={100}
                      value={p.nota ?? ''}
                      onChange={e => setNota(p.participante_id, e.target.value)}
                      placeholder="—"
                      style={{
                        width:70, padding:'5px 8px', borderRadius:6, border:'1px solid #cbd5e1', fontSize:13, textAlign:'center',
                        backgroundColor: aprobado === true ? '#f0fdf4' : aprobado === false ? '#fef2f2' : '#fff',
                      }}
                    />
                  </td>
                  <td style={{ padding:'9px 12px', borderBottom:'1px solid #f1f5f9' }}>
                    {aprobado === true  && <span style={{ fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:99, backgroundColor:'#dcfce7', color:'#15803d' }}>Aprobado</span>}
                    {aprobado === false && <span style={{ fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:99, backgroundColor:'#fee2e2', color:'#dc2626' }}>Reprobado</span>}
                    {aprobado === null  && <span style={{ fontSize:11, color:'#94a3b8' }}>Sin nota</span>}
                  </td>
                  <td style={{ padding:'9px 12px', borderBottom:'1px solid #f1f5f9' }}>
                    <button
                      onClick={() => generarCertificadoPDF({ participante: { nombre:p.nombre, rut:p.rut, cargo:p.cargo, area:p.area }, capacitacion, evaluacion: p })}
                      title="Descargar certificado"
                      style={{ display:'flex', alignItems:'center', gap:5, padding:'5px 10px', borderRadius:6, border:'1px solid #e2e8f0', backgroundColor:'#fff', cursor:'pointer', fontSize:11 }}
                    >
                      <Download size={12} color="#1e3a8a" /> PDF
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Panel principal ────────────────────────────────────────
export default function DetalleCapacitacion({ capId, onCerrar, onEditar }) {
  const [cap, setCap]     = useState(null);
  const [tab, setTab]     = useState('info');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!capId) return;
    setCargando(true);
    setTab('info');
    fetch(`/api/capacitaciones/${capId}`)
      .then(r => r.json()).then(d => { setCap(d); setCargando(false); }).catch(() => setCargando(false));
  }, [capId]);

  if (!capId) return null;

  const TABS = [
    { id:'info',       label:'📋 Información' },
    { id:'asistencia', label:'✅ Asistencia' },
    { id:'evaluaciones', label:'📝 Evaluaciones' },
  ];

  const est = ESTADO_STYLE[cap?.estado] || {};

  return (
    <div style={{
      position:'fixed', inset:0, zIndex:40, display:'flex', justifyContent:'flex-end',
      backgroundColor:'rgba(0,0,0,0.3)',
    }} onClick={e => { if (e.target === e.currentTarget) onCerrar?.(); }}>
      <div style={{
        width:'100%', maxWidth:640, height:'100%', backgroundColor:'#fff',
        display:'flex', flexDirection:'column', boxShadow:'-8px 0 32px rgba(0,0,0,0.15)',
        overflowY:'auto',
      }}>
        {/* Header */}
        <div style={{ backgroundColor:'#1e3a8a', padding:'20px 24px', flexShrink:0 }}>
          <div style={{ display:'flex', alignItems:'flex-start', gap:12 }}>
            <div style={{ flex:1 }}>
              {cap && (
                <Badge value={cap.tipo} map={TIPO_LABEL} styleMap={{ induccion:{bg:'#93c5fd',text:'#1e3a8a'}, obligatoria:{bg:'#fde68a',text:'#78350f'}, especifica:{bg:'#6ee7b7',text:'#064e3b'}, charla:{bg:'#c4b5fd',text:'#4c1d95'}, taller:{bg:'#fca5a5',text:'#7f1d1d'}, simulacro:{bg:'#f9a8d4',text:'#831843'} }} />
              )}
              <h2 style={{ fontSize:16, fontWeight:800, color:'#fff', margin:'8px 0 4px', lineHeight:1.3 }}>
                {cargando ? 'Cargando...' : cap?.titulo}
              </h2>
              {cap && <p style={{ fontSize:12, color:'#93c5fd', margin:0 }}>{fmtFecha(cap.fecha_programada)}{cap.duracion_horas ? ` · ${cap.duracion_horas}h` : ''}</p>}
            </div>
            <div style={{ display:'flex', gap:8, alignItems:'center', flexShrink:0 }}>
              {cap && (
                <button onClick={onEditar}
                  style={{ padding:'6px 12px', borderRadius:7, border:'1px solid rgba(255,255,255,0.3)', backgroundColor:'transparent', color:'#fff', fontSize:12, cursor:'pointer' }}>
                  Editar
                </button>
              )}
              <button onClick={onCerrar}
                style={{ width:32, height:32, borderRadius:8, border:'none', backgroundColor:'rgba(255,255,255,0.15)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <X size={16} color="#fff" />
              </button>
            </div>
          </div>
        </div>

        {/* Estado chip */}
        {cap && (
          <div style={{ padding:'12px 24px', backgroundColor:'#f8fafc', borderBottom:'1px solid #e2e8f0', flexShrink:0 }}>
            <Badge value={cap.estado} styleMap={ESTADO_STYLE} map={{ realizada:'Realizada', programada:'Programada', cancelada:'Cancelada', postergada:'Postergada' }} />
            {cap.lugar && <span style={{ fontSize:12, color:'#64748b', marginLeft:10 }}>📍 {cap.lugar}</span>}
          </div>
        )}

        {/* Tabs */}
        <div style={{ display:'flex', gap:2, padding:'8px 16px', borderBottom:'1px solid #e2e8f0', flexShrink:0 }}>
          {TABS.map(t => {
            const act = tab === t.id;
            return (
              <button key={t.id} onClick={() => setTab(t.id)}
                style={{ padding:'7px 14px', borderRadius:8, border:'none', cursor:'pointer', fontSize:13, fontWeight: act ? 700 : 500,
                  backgroundColor: act ? '#1e3a8a' : 'transparent', color: act ? '#fff' : '#64748b' }}>
                {t.label}
              </button>
            );
          })}
        </div>

        {/* Contenido */}
        <div style={{ flex:1, overflowY:'auto', padding:24 }}>
          {cargando && <div style={{ textAlign:'center', padding:40, color:'#94a3b8' }}>Cargando...</div>}

          {!cargando && cap && tab === 'info' && (
            <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
              {[
                ['Descripción',     cap.descripcion],
                ['Relator/a',       cap.relator],
                ['Empresa relatora',cap.empresa_relator],
                ['Modalidad',       cap.modalidad ? cap.modalidad.charAt(0).toUpperCase() + cap.modalidad.slice(1) : null],
                ['Hora',            cap.hora_inicio ? `${cap.hora_inicio}${cap.hora_termino ? ' – ' + cap.hora_termino : ''}` : null],
                ['Marco legal',     cap.marco_legal],
                ['Observaciones',   cap.observaciones],
              ].filter(([,v]) => v).map(([k, v]) => (
                <div key={k}>
                  <p style={{ fontSize:11, fontWeight:700, color:'#94a3b8', textTransform:'uppercase', letterSpacing:'0.05em', margin:'0 0 4px' }}>{k}</p>
                  <p style={{ fontSize:13, color:'#1e293b', margin:0, lineHeight:1.6 }}>{v}</p>
                </div>
              ))}
            </div>
          )}

          {!cargando && cap && tab === 'asistencia' && (
            <TabAsistencia capId={capId} capEstado={cap.estado} />
          )}

          {!cargando && cap && tab === 'evaluaciones' && (
            <TabEvaluaciones capId={capId} capacitacion={cap} />
          )}
        </div>
      </div>
    </div>
  );
}
