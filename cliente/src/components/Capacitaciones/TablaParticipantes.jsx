import { useState, useEffect } from 'react';
import { UserPlus, Edit2, UserX, UserCheck } from 'lucide-react';

const VACÍO = { nombre:'', rut:'', cargo:'', area:'', email:'' };

export default function TablaParticipantes() {
  const [lista, setLista]       = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modal, setModal]       = useState(null); // null | { modo:'nuevo'|'editar', datos }
  const [form, setForm]         = useState(VACÍO);
  const [guardando, setGuardando] = useState(false);
  const [error, setError]       = useState('');
  const [busqueda, setBusqueda] = useState('');

  const cargar = () => {
    setCargando(true);
    fetch('/api/capacitaciones/participantes')
      .then(r => r.json())
      .then(d => { setLista(d); setCargando(false); })
      .catch(() => setCargando(false));
  };

  useEffect(() => { cargar(); }, []);

  const abrirNuevo = () => {
    setForm(VACÍO);
    setError('');
    setModal({ modo: 'nuevo' });
  };

  const abrirEditar = (p) => {
    setForm({ nombre: p.nombre, rut: p.rut, cargo: p.cargo||'', area: p.area||'', email: p.email||'' });
    setError('');
    setModal({ modo: 'editar', id: p.id });
  };

  const guardar = async () => {
    if (!form.nombre.trim() || !form.rut.trim()) { setError('Nombre y RUT son obligatorios.'); return; }
    setGuardando(true);
    setError('');
    try {
      const url  = modal.modo === 'nuevo' ? '/api/capacitaciones/participantes' : `/api/capacitaciones/participantes/${modal.id}`;
      const meth = modal.modo === 'nuevo' ? 'POST' : 'PUT';
      const body = modal.modo === 'editar' ? { ...form, activo: true } : form;
      const r = await fetch(url, { method: meth, headers: { 'Content-Type':'application/json' }, body: JSON.stringify(body) });
      if (!r.ok) { const d = await r.json(); setError(d.error || 'Error al guardar'); setGuardando(false); return; }
      setModal(null);
      cargar();
    } catch { setError('Error de conexión'); }
    setGuardando(false);
  };

  const toggleActivo = async (p) => {
    await fetch(`/api/capacitaciones/participantes/${p.id}`, {
      method: 'PUT',
      headers: { 'Content-Type':'application/json' },
      body: JSON.stringify({ nombre:p.nombre, rut:p.rut, cargo:p.cargo, area:p.area, email:p.email, activo: !p.activo }),
    });
    cargar();
  };

  const filtrados = lista.filter(p =>
    `${p.nombre} ${p.rut} ${p.cargo} ${p.area}`.toLowerCase().includes(busqueda.toLowerCase())
  );
  const activos = lista.filter(p => p.activo).length;

  return (
    <div>
      {/* Barra superior */}
      <div style={{ display:'flex', gap:12, alignItems:'center', marginBottom:18, flexWrap:'wrap' }}>
        <input
          placeholder="Buscar por nombre, RUT, cargo..."
          value={busqueda}
          onChange={e => setBusqueda(e.target.value)}
          style={{ flex:1, minWidth:220, padding:'8px 12px', borderRadius:8, border:'1px solid #cbd5e1', fontSize:13 }}
        />
        <span style={{ fontSize:12, color:'#64748b' }}>{activos} activos de {lista.length}</span>
        <button
          onClick={abrirNuevo}
          style={{
            display:'flex', alignItems:'center', gap:6, padding:'8px 16px', borderRadius:8,
            border:'none', backgroundColor:'#1e3a8a', color:'#fff', fontSize:13, fontWeight:700, cursor:'pointer',
          }}
        >
          <UserPlus size={15} /> Agregar
        </button>
      </div>

      {cargando && <div style={{ textAlign:'center', padding:40, color:'#94a3b8' }}>Cargando...</div>}

      {!cargando && (
        <div style={{ overflowX:'auto' }}>
          <table style={{ width:'100%', borderCollapse:'collapse', fontSize:13 }}>
            <thead>
              <tr style={{ backgroundColor:'#f8fafc' }}>
                {['Nombre','RUT','Cargo','Área','Email','Caps. asistidas','Estado','Acciones'].map(h => (
                  <th key={h} style={{ padding:'10px 12px', textAlign:'left', color:'#64748b', fontWeight:600, fontSize:11,
                    textTransform:'uppercase', letterSpacing:'0.05em', borderBottom:'1px solid #e2e8f0', whiteSpace:'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtrados.map((p, idx) => (
                <tr key={p.id} style={{ backgroundColor: idx%2===0 ? '#fff' : '#fafafa', opacity: p.activo ? 1 : 0.55 }}>
                  <td style={{ padding:'10px 12px', fontWeight:600, color:'#1e293b', borderBottom:'1px solid #f1f5f9' }}>{p.nombre}</td>
                  <td style={{ padding:'10px 12px', color:'#475569', borderBottom:'1px solid #f1f5f9', whiteSpace:'nowrap' }}>{p.rut}</td>
                  <td style={{ padding:'10px 12px', color:'#475569', borderBottom:'1px solid #f1f5f9' }}>{p.cargo || '-'}</td>
                  <td style={{ padding:'10px 12px', color:'#475569', borderBottom:'1px solid #f1f5f9' }}>{p.area || '-'}</td>
                  <td style={{ padding:'10px 12px', color:'#475569', borderBottom:'1px solid #f1f5f9', fontSize:12 }}>{p.email || '-'}</td>
                  <td style={{ padding:'10px 12px', textAlign:'center', borderBottom:'1px solid #f1f5f9' }}>
                    <span style={{ fontSize:12, fontWeight:700, color:'#1e3a8a' }}>{p.asistidas}/{p.total_caps}</span>
                  </td>
                  <td style={{ padding:'10px 12px', borderBottom:'1px solid #f1f5f9' }}>
                    <span style={{
                      fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:99,
                      backgroundColor: p.activo ? '#dcfce7' : '#fee2e2',
                      color: p.activo ? '#15803d' : '#dc2626',
                    }}>{p.activo ? 'Activo' : 'Inactivo'}</span>
                  </td>
                  <td style={{ padding:'10px 12px', borderBottom:'1px solid #f1f5f9' }}>
                    <div style={{ display:'flex', gap:6 }}>
                      <button onClick={() => abrirEditar(p)} title="Editar"
                        style={{ padding:'5px 8px', borderRadius:6, border:'1px solid #e2e8f0', backgroundColor:'#fff', cursor:'pointer' }}>
                        <Edit2 size={13} color="#475569" />
                      </button>
                      <button onClick={() => toggleActivo(p)} title={p.activo ? 'Desactivar' : 'Activar'}
                        style={{ padding:'5px 8px', borderRadius:6, border:'1px solid #e2e8f0', backgroundColor:'#fff', cursor:'pointer' }}>
                        {p.activo ? <UserX size={13} color="#dc2626" /> : <UserCheck size={13} color="#16a34a" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtrados.length === 0 && (
                <tr><td colSpan={8} style={{ textAlign:'center', padding:32, color:'#94a3b8' }}>Sin resultados</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal */}
      {modal && (
        <div style={{ position:'fixed', inset:0, backgroundColor:'rgba(0,0,0,0.45)', zIndex:50, display:'flex', alignItems:'center', justifyContent:'center' }}
          onClick={e => { if (e.target === e.currentTarget) setModal(null); }}>
          <div style={{ backgroundColor:'#fff', borderRadius:14, padding:28, width:'100%', maxWidth:460, boxShadow:'0 20px 60px rgba(0,0,0,0.2)' }}>
            <h3 style={{ fontSize:16, fontWeight:800, color:'#1e293b', margin:'0 0 20px' }}>
              {modal.modo === 'nuevo' ? 'Agregar participante' : 'Editar participante'}
            </h3>

            {[
              { key:'nombre', label:'Nombre completo *', placeholder:'María González López' },
              { key:'rut',    label:'RUT *',            placeholder:'12.345.678-9' },
              { key:'cargo',  label:'Cargo',            placeholder:'Cajera' },
              { key:'area',   label:'Área',             placeholder:'Cajas' },
              { key:'email',  label:'Email',            placeholder:'maria@falabella.cl' },
            ].map(({ key, label, placeholder }) => (
              <div key={key} style={{ marginBottom:14 }}>
                <label style={{ display:'block', fontSize:12, fontWeight:600, color:'#475569', marginBottom:4 }}>{label}</label>
                <input
                  value={form[key]}
                  onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                  placeholder={placeholder}
                  style={{ width:'100%', padding:'8px 12px', borderRadius:8, border:'1px solid #cbd5e1', fontSize:13, boxSizing:'border-box' }}
                />
              </div>
            ))}

            {error && <p style={{ color:'#dc2626', fontSize:12, margin:'0 0 12px' }}>{error}</p>}

            <div style={{ display:'flex', gap:10, justifyContent:'flex-end', marginTop:8 }}>
              <button onClick={() => setModal(null)}
                style={{ padding:'8px 16px', borderRadius:8, border:'1px solid #e2e8f0', backgroundColor:'#fff', cursor:'pointer', fontSize:13 }}>
                Cancelar
              </button>
              <button onClick={guardar} disabled={guardando}
                style={{ padding:'8px 20px', borderRadius:8, border:'none', backgroundColor:'#1e3a8a', color:'#fff', cursor:'pointer', fontSize:13, fontWeight:700 }}>
                {guardando ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
