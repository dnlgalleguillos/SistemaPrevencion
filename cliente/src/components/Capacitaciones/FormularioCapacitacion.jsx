import { useState, useEffect } from 'react';

const MESES = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
const TIPOS = ['induccion','obligatoria','especifica','charla','taller','simulacro'];
const TIPO_LABEL = { induccion:'Inducción', obligatoria:'Obligatoria', especifica:'Específica', charla:'Charla', taller:'Taller', simulacro:'Simulacro' };
const ESTADOS = ['programada','realizada','cancelada','postergada'];
const ESTADO_LABEL = { programada:'Programada', realizada:'Realizada', cancelada:'Cancelada', postergada:'Postergada' };

const VACÍO = {
  titulo:'', descripcion:'', tipo:'obligatoria', modalidad:'presencial',
  relator:'', empresa_relator:'', duracion_horas:'',
  fecha_programada:'', hora_inicio:'', hora_termino:'',
  lugar:'Sala de Capacitaciones, Empresa Retail Calama',
  estado:'programada', año:2026, mes:1,
  marco_legal:'', observaciones:'',
};

export default function FormularioCapacitacion({ inicial, onGuardar, onCerrar }) {
  const [form, setForm]   = useState(inicial ? { ...VACÍO, ...inicial } : VACÍO);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setForm(inicial ? { ...VACÍO, ...inicial } : VACÍO);
    setError('');
  }, [inicial]);

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  // Sincroniza mes desde fecha_programada si el usuario cambia la fecha
  const handleFecha = (v) => {
    set('fecha_programada', v);
    if (v) {
      const m = parseInt(v.split('-')[1]);
      if (m >= 1 && m <= 12) set('mes', m);
    }
  };

  const guardar = async () => {
    if (!form.titulo.trim()) { setError('El título es obligatorio.'); return; }
    setGuardando(true);
    setError('');
    try {
      const esEdicion = Boolean(inicial?.id);
      const url  = esEdicion ? `/api/capacitaciones/${inicial.id}` : '/api/capacitaciones';
      const meth = esEdicion ? 'PUT' : 'POST';
      const body = {
        ...form,
        duracion_horas: form.duracion_horas !== '' ? parseFloat(form.duracion_horas) : null,
        año: parseInt(form.año),
        mes: parseInt(form.mes),
      };
      const r = await fetch(url, { method: meth, headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
      if (!r.ok) { const d = await r.json(); setError(d.error || 'Error'); setGuardando(false); return; }
      onGuardar && onGuardar();
    } catch { setError('Error de conexión'); }
    setGuardando(false);
  };

  const campo = (label, key, props = {}) => (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#475569', marginBottom:4 }}>{label}</label>
      <input
        value={form[key] ?? ''}
        onChange={e => set(key, e.target.value)}
        style={{ width:'100%', padding:'8px 12px', borderRadius:8, border:'1px solid #cbd5e1', fontSize:13, boxSizing:'border-box' }}
        {...props}
      />
    </div>
  );

  const select = (label, key, opciones, labelMap) => (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#475569', marginBottom:4 }}>{label}</label>
      <select
        value={form[key]}
        onChange={e => set(key, e.target.value)}
        style={{ width:'100%', padding:'8px 12px', borderRadius:8, border:'1px solid #cbd5e1', fontSize:13, boxSizing:'border-box', backgroundColor:'#fff' }}
      >
        {opciones.map(o => <option key={o} value={o}>{labelMap ? labelMap[o] : o}</option>)}
      </select>
    </div>
  );

  return (
    <div style={{ position:'fixed', inset:0, backgroundColor:'rgba(0,0,0,0.45)', zIndex:50, display:'flex', alignItems:'flex-start', justifyContent:'center', overflowY:'auto', padding:'40px 16px' }}
      onClick={e => { if (e.target === e.currentTarget) onCerrar && onCerrar(); }}>
      <div style={{ backgroundColor:'#fff', borderRadius:16, padding:28, width:'100%', maxWidth:620, boxShadow:'0 24px 60px rgba(0,0,0,0.2)' }}>
        <h3 style={{ fontSize:17, fontWeight:800, color:'#1e293b', margin:'0 0 22px' }}>
          {inicial?.id ? 'Editar capacitación' : 'Nueva capacitación'}
        </h3>

        {campo('Título *', 'titulo', { placeholder:'Inducción en Prevención de Riesgos' })}

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
          {select('Tipo *',     'tipo',     TIPOS,    TIPO_LABEL)}
          {select('Modalidad',  'modalidad',['presencial','online','mixta'], { presencial:'Presencial', online:'Online', mixta:'Mixta' })}
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
          {campo('Relator/a', 'relator', { placeholder:'Nombre del relator' })}
          {campo('Empresa relatora', 'empresa_relator', { placeholder:'Mutual de Seguridad CChC' })}
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:14 }}>
          {campo('Fecha', 'fecha_programada', { type:'date', onChange: e => handleFecha(e.target.value) })}
          {campo('Hora inicio', 'hora_inicio', { type:'time' })}
          {campo('Hora término', 'hora_termino', { type:'time' })}
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr', gap:14 }}>
          {campo('Lugar', 'lugar', { placeholder:'Sala de Capacitaciones' })}
          {campo('Duración (horas)', 'duracion_horas', { type:'number', min:0.5, step:0.5, placeholder:'4' })}
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:14 }}>
          {select('Estado', 'estado', ESTADOS, ESTADO_LABEL)}
          <div style={{ marginBottom:14 }}>
            <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#475569', marginBottom:4 }}>Año</label>
            <select value={form.año} onChange={e => set('año', parseInt(e.target.value))}
              style={{ width:'100%', padding:'8px 12px', borderRadius:8, border:'1px solid #cbd5e1', fontSize:13, backgroundColor:'#fff' }}>
              {[2025,2026,2027].map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div style={{ marginBottom:14 }}>
            <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#475569', marginBottom:4 }}>Mes</label>
            <select value={form.mes} onChange={e => set('mes', parseInt(e.target.value))}
              style={{ width:'100%', padding:'8px 12px', borderRadius:8, border:'1px solid #cbd5e1', fontSize:13, backgroundColor:'#fff' }}>
              {MESES.map((m, i) => <option key={i+1} value={i+1}>{m}</option>)}
            </select>
          </div>
        </div>

        {campo('Marco legal', 'marco_legal', { placeholder:'DS N°40 · Ley 16.744' })}

        <div style={{ marginBottom:14 }}>
          <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#475569', marginBottom:4 }}>Descripción</label>
          <textarea value={form.descripcion || ''} onChange={e => set('descripcion', e.target.value)}
            rows={3} placeholder="Descripción del contenido de la capacitación..."
            style={{ width:'100%', padding:'8px 12px', borderRadius:8, border:'1px solid #cbd5e1', fontSize:13, boxSizing:'border-box', resize:'vertical' }} />
        </div>

        <div style={{ marginBottom:14 }}>
          <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#475569', marginBottom:4 }}>Observaciones</label>
          <textarea value={form.observaciones || ''} onChange={e => set('observaciones', e.target.value)}
            rows={2}
            style={{ width:'100%', padding:'8px 12px', borderRadius:8, border:'1px solid #cbd5e1', fontSize:13, boxSizing:'border-box', resize:'vertical' }} />
        </div>

        {error && <p style={{ color:'#dc2626', fontSize:12, margin:'0 0 12px' }}>{error}</p>}

        <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:8 }}>
          <button onClick={onCerrar}
            style={{ padding:'9px 20px', borderRadius:8, border:'1px solid #e2e8f0', backgroundColor:'#fff', cursor:'pointer', fontSize:13 }}>
            Cancelar
          </button>
          <button onClick={guardar} disabled={guardando}
            style={{ padding:'9px 24px', borderRadius:8, border:'none', backgroundColor:'#1e3a8a', color:'#fff', cursor:'pointer', fontSize:13, fontWeight:700 }}>
            {guardando ? 'Guardando...' : (inicial?.id ? 'Actualizar' : 'Crear capacitación')}
          </button>
        </div>
      </div>
    </div>
  );
}
