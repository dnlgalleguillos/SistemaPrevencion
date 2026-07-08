import { useEffect, useState } from 'react';

function formatFecha(f) {
  if (!f) return '';
  const [y, m, d] = f.split('-');
  return `${d}/${m}/${y}`;
}

function SeccionTitulo({ numero, titulo }) {
  return (
    <div style={{
      fontSize: 12, fontWeight: 800, color: '#1e3a8a',
      textTransform: 'uppercase', letterSpacing: '0.05em',
      borderBottom: '2px solid #1e3a8a22', paddingBottom: 6, marginBottom: 14,
    }}>
      {numero}. {titulo}
    </div>
  );
}

export default function FormularioActa({ actaId, onGuardado, onCancelar }) {
  const esEdicion = Boolean(actaId);

  const [integrantes, setIntegrantes] = useState([]);
  const [accidentabilidad, setAccidentabilidad] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [cargando, setCargando] = useState(true);

  const [encabezado, setEncabezado] = useState({
    tipo: 'ordinaria',
    motivo_extraordinaria: '',
    fecha_reunion: new Date().toISOString().slice(0, 10),
    hora_inicio: '09:00',
    hora_termino: '',
    lugar: 'Sala de reuniones, Empresa Retail Calama',
    observaciones: '',
    fecha_proxima_reunion: '',
    presidente_nombre: 'Carlos Mendoza Rivas',
    secretario_nombre: 'María González López',
    estado: 'borrador',
  });
  const [asistencia, setAsistencia] = useState([]);
  const [temas, setTemas] = useState([{ descripcion: '', responsable: '', observaciones: '' }]);
  const [acuerdos, setAcuerdos] = useState([{ descripcion: '', responsable: '', plazo: '', prioridad: 'media' }]);

  useEffect(() => {
    const cargarDatos = async () => {
      const [resInt, resDash] = await Promise.all([
        fetch('/api/cphs/integrantes').then((r) => r.json()),
        fetch('/api/accidentes?limit=1').then((r) => r.json()).catch(() => null),
      ]);
      setIntegrantes(resInt);

      if (esEdicion) {
        const resActa = await fetch(`/api/cphs/actas/${actaId}`).then((r) => r.json());
        setEncabezado({
          tipo: resActa.tipo, motivo_extraordinaria: resActa.motivo_extraordinaria || '',
          fecha_reunion: resActa.fecha_reunion, hora_inicio: resActa.hora_inicio,
          hora_termino: resActa.hora_termino || '', lugar: resActa.lugar,
          observaciones: resActa.observaciones || '', fecha_proxima_reunion: resActa.fecha_proxima_reunion || '',
          presidente_nombre: resActa.presidente_nombre, secretario_nombre: resActa.secretario_nombre,
          estado: resActa.estado,
        });
        setAsistencia(resActa.asistencia?.map((a) => ({ integrante_id: a.integrante_id, asistio: a.asistio })) || []);
        setTemas(resActa.temas?.length ? resActa.temas : [{ descripcion: '', responsable: '', observaciones: '' }]);
        setAcuerdos(resActa.acuerdos?.length ? resActa.acuerdos : [{ descripcion: '', responsable: '', plazo: '', prioridad: 'media' }]);
      } else {
        setAsistencia(resInt.map((i) => ({ integrante_id: i.id, asistio: i.es_titular })));
      }
      setCargando(false);
    };
    cargarDatos();
  }, [actaId]);

  // Estadísticas de accidentabilidad del período
  useEffect(() => {
    if (!encabezado.fecha_reunion) return;
    const año = encabezado.fecha_reunion.slice(0, 4);
    const mes = encabezado.fecha_reunion.slice(5, 7);
    fetch(`/api/dashboard/resumen`)
      .then((r) => r.json())
      .then((d) => setAccidentabilidad(d))
      .catch(() => {});
  }, [encabezado.fecha_reunion]);

  const setEnc = (k, v) => setEncabezado((f) => ({ ...f, [k]: v }));

  const toggleAsistencia = (id) => {
    setAsistencia((prev) => prev.map((a) => a.integrante_id === id ? { ...a, asistio: !a.asistio } : a));
  };

  const quorumPresente = asistencia.filter((a) => a.asistio).length;
  const quorumValido = quorumPresente >= Math.ceil(integrantes.length / 2);

  const addTema = () => setTemas((t) => [...t, { descripcion: '', responsable: '', observaciones: '' }]);
  const setTema = (i, k, v) => setTemas((prev) => prev.map((t, idx) => idx === i ? { ...t, [k]: v } : t));
  const removeTema = (i) => setTemas((t) => t.filter((_, idx) => idx !== i));

  const addAcuerdo = () => setAcuerdos((a) => [...a, { descripcion: '', responsable: '', plazo: '', prioridad: 'media' }]);
  const setAcuerdo = (i, k, v) => setAcuerdos((prev) => prev.map((a, idx) => idx === i ? { ...a, [k]: v } : a));
  const removeAcuerdo = (i) => setAcuerdos((a) => a.filter((_, idx) => idx !== i));

  const guardar = async (estadoFinal) => {
    setGuardando(true);
    const payload = {
      ...encabezado, estado: estadoFinal,
      asistencia, temas: temas.filter((t) => t.descripcion.trim()),
      acuerdos: acuerdos.filter((a) => a.descripcion.trim()),
    };
    const url = esEdicion ? `/api/cphs/actas/${actaId}` : '/api/cphs/actas';
    const method = esEdicion ? 'PUT' : 'POST';
    await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    setGuardando(false);
    onGuardado();
  };

  const estiloInput = {
    width: '100%', padding: '8px 12px', borderRadius: 8,
    border: '1.5px solid #e2e8f0', fontSize: 13, boxSizing: 'border-box',
  };
  const estiloLabel = { display: 'block', fontSize: 12, fontWeight: 700, color: '#374151', marginBottom: 4 };
  const estiloSeccion = { backgroundColor: '#f8fafc', borderRadius: 12, padding: 18, marginBottom: 18, border: '1px solid #e2e8f0' };

  if (cargando) return <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>Cargando formulario...</div>;

  return (
    <div>
      {/* Encabezado */}
      <div style={estiloSeccion}>
        <SeccionTitulo numero="1" titulo="Encabezado del Acta" />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
          <div>
            <label style={estiloLabel}>Tipo de reunión</label>
            <select style={estiloInput} value={encabezado.tipo} onChange={(e) => setEnc('tipo', e.target.value)}>
              <option value="ordinaria">Ordinaria</option>
              <option value="extraordinaria">Extraordinaria</option>
            </select>
          </div>
          {encabezado.tipo === 'extraordinaria' && (
            <div>
              <label style={estiloLabel}>Motivo de la reunión extraordinaria</label>
              <input style={estiloInput} value={encabezado.motivo_extraordinaria} onChange={(e) => setEnc('motivo_extraordinaria', e.target.value)} placeholder="Accidente grave, etc." />
            </div>
          )}
          <div>
            <label style={estiloLabel}>Fecha de la reunión</label>
            <input type="date" style={estiloInput} value={encabezado.fecha_reunion} onChange={(e) => setEnc('fecha_reunion', e.target.value)} />
          </div>
          <div>
            <label style={estiloLabel}>Hora inicio</label>
            <input type="time" style={estiloInput} value={encabezado.hora_inicio} onChange={(e) => setEnc('hora_inicio', e.target.value)} />
          </div>
          <div>
            <label style={estiloLabel}>Hora término</label>
            <input type="time" style={estiloInput} value={encabezado.hora_termino} onChange={(e) => setEnc('hora_termino', e.target.value)} />
          </div>
          <div style={{ gridColumn: '1/-1' }}>
            <label style={estiloLabel}>Lugar de la reunión</label>
            <input style={estiloInput} value={encabezado.lugar} onChange={(e) => setEnc('lugar', e.target.value)} />
          </div>
        </div>
      </div>

      {/* Asistencia */}
      <div style={estiloSeccion}>
        <SeccionTitulo numero="2" titulo="Registro de Asistencia" />
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 8,
          padding: '8px 14px', borderRadius: 99, marginBottom: 14,
          backgroundColor: quorumValido ? '#dcfce7' : '#fef2f2',
          border: `1.5px solid ${quorumValido ? '#86efac' : '#fca5a5'}`,
          fontSize: 13, fontWeight: 700,
          color: quorumValido ? '#16a34a' : '#dc2626',
        }}>
          {quorumValido ? '✅' : '❌'} Quórum: {quorumPresente}/{integrantes.length} integrantes
          {!quorumValido && ' — La reunión no es válida sin quórum mínimo'}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {['empresa', 'trabajador'].map((tipo) => (
            <div key={tipo}>
              <div style={{ fontSize: 12, fontWeight: 700, color: tipo === 'empresa' ? '#1e3a8a' : '#7c3aed', marginBottom: 8 }}>
                {tipo === 'empresa' ? '🏢 Representantes Empresa' : '👷 Representantes Trabajadores'}
              </div>
              {integrantes.filter((i) => i.tipo === tipo).map((integrante) => {
                const asi = asistencia.find((a) => a.integrante_id === integrante.id);
                return (
                  <label key={integrante.id} style={{
                    display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer',
                    padding: '6px 10px', borderRadius: 7, marginBottom: 4,
                    backgroundColor: asi?.asistio ? '#eff6ff' : '#f8fafc',
                    border: `1px solid ${asi?.asistio ? '#bfdbfe' : '#e2e8f0'}`,
                    fontSize: 13,
                  }}>
                    <input type="checkbox" checked={Boolean(asi?.asistio)} onChange={() => toggleAsistencia(integrante.id)}
                      style={{ width: 15, height: 15, accentColor: '#1e3a8a' }} />
                    <div>
                      <div style={{ fontWeight: 600, color: '#1e293b' }}>{integrante.nombre}</div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>{integrante.rol_cphs === 'suplente' ? '(Suplente) ' : ''}{integrante.cargo_empresa}</div>
                    </div>
                  </label>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Accidentabilidad */}
      {accidentabilidad && (
        <div style={estiloSeccion}>
          <SeccionTitulo numero="3" titulo="Estadísticas de Accidentabilidad del Período" />
          <div style={{
            backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: 8, padding: 12,
            fontSize: 12, color: '#64748b',
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
              {[
                { label: 'Accidentes totales', valor: accidentabilidad.total_accidentes || 0 },
                { label: 'Días perdidos', valor: accidentabilidad.total_dias_perdidos || 0 },
                { label: 'Con derivación', valor: accidentabilidad.con_derivacion || 0 },
                { label: 'Investigados', valor: accidentabilidad.investigados || 0 },
              ].map(({ label, valor }) => (
                <div key={label} style={{ textAlign: 'center', padding: 8, backgroundColor: '#f8fafc', borderRadius: 7 }}>
                  <div style={{ fontSize: 20, fontWeight: 800, color: '#1e3a8a' }}>{valor}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 2 }}>{label}</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: 8, fontSize: 11, color: '#94a3b8' }}>
              * Datos obtenidos automáticamente del módulo de Accidentes
            </div>
          </div>
        </div>
      )}

      {/* Temas */}
      <div style={estiloSeccion}>
        <SeccionTitulo numero="4" titulo="Temas Tratados" />
        {temas.map((tema, i) => (
          <div key={i} style={{
            backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: 10,
            padding: 14, marginBottom: 10,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#1e3a8a' }}>Tema {i + 1}</span>
              {temas.length > 1 && (
                <button onClick={() => removeTema(i)} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: 13 }}>✕ Eliminar</button>
              )}
            </div>
            <div style={{ marginBottom: 8 }}>
              <label style={estiloLabel}>Descripción del tema *</label>
              <textarea
                style={{ ...estiloInput, height: 60, resize: 'vertical' }}
                value={tema.descripcion}
                onChange={(e) => setTema(i, 'descripcion', e.target.value)}
                placeholder="Describir el tema tratado en la reunión..."
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <label style={estiloLabel}>Responsable de informar</label>
                <input style={estiloInput} value={tema.responsable} onChange={(e) => setTema(i, 'responsable', e.target.value)} placeholder="Nombre del responsable" />
              </div>
              <div>
                <label style={estiloLabel}>Observaciones</label>
                <input style={estiloInput} value={tema.observaciones} onChange={(e) => setTema(i, 'observaciones', e.target.value)} placeholder="Notas adicionales" />
              </div>
            </div>
          </div>
        ))}
        <button onClick={addTema} style={{
          padding: '7px 16px', borderRadius: 8, border: '1.5px dashed #3b82f6',
          backgroundColor: '#eff6ff', color: '#3b82f6', fontSize: 13, fontWeight: 600, cursor: 'pointer',
        }}>
          + Agregar tema
        </button>
      </div>

      {/* Acuerdos */}
      <div style={estiloSeccion}>
        <SeccionTitulo numero="5" titulo="Acuerdos Tomados" />
        {acuerdos.map((ac, i) => (
          <div key={i} style={{
            backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: 10,
            padding: 14, marginBottom: 10,
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#1e3a8a' }}>Acuerdo {i + 1}</span>
              {acuerdos.length > 1 && (
                <button onClick={() => removeAcuerdo(i)} style={{ background: 'none', border: 'none', color: '#dc2626', cursor: 'pointer', fontSize: 13 }}>✕ Eliminar</button>
              )}
            </div>
            <div style={{ marginBottom: 8 }}>
              <label style={estiloLabel}>Descripción del acuerdo *</label>
              <textarea
                style={{ ...estiloInput, height: 60, resize: 'vertical' }}
                value={ac.descripcion}
                onChange={(e) => setAcuerdo(i, 'descripcion', e.target.value)}
                placeholder="Describir el acuerdo de forma clara y específica..."
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
              <div>
                <label style={estiloLabel}>Responsable *</label>
                <input style={estiloInput} value={ac.responsable} onChange={(e) => setAcuerdo(i, 'responsable', e.target.value)} placeholder="Nombre o cargo" />
              </div>
              <div>
                <label style={estiloLabel}>Plazo *</label>
                <input type="date" style={estiloInput} value={ac.plazo} onChange={(e) => setAcuerdo(i, 'plazo', e.target.value)} />
              </div>
              <div>
                <label style={estiloLabel}>Prioridad</label>
                <select style={estiloInput} value={ac.prioridad} onChange={(e) => setAcuerdo(i, 'prioridad', e.target.value)}>
                  <option value="alta">🔴 Alta</option>
                  <option value="media">🟡 Media</option>
                  <option value="baja">🟢 Baja</option>
                </select>
              </div>
            </div>
          </div>
        ))}
        <button onClick={addAcuerdo} style={{
          padding: '7px 16px', borderRadius: 8, border: '1.5px dashed #16a34a',
          backgroundColor: '#f0fdf4', color: '#16a34a', fontSize: 13, fontWeight: 600, cursor: 'pointer',
        }}>
          + Agregar acuerdo
        </button>
      </div>

      {/* Cierre */}
      <div style={estiloSeccion}>
        <SeccionTitulo numero="6" titulo="Cierre del Acta" />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <div>
            <label style={estiloLabel}>Fecha próxima reunión</label>
            <input type="date" style={estiloInput} value={encabezado.fecha_proxima_reunion} onChange={(e) => setEnc('fecha_proxima_reunion', e.target.value)} />
          </div>
          <div style={{ gridColumn: '1/-1' }}>
            <label style={estiloLabel}>Observaciones generales</label>
            <textarea style={{ ...estiloInput, height: 70, resize: 'vertical' }} value={encabezado.observaciones} onChange={(e) => setEnc('observaciones', e.target.value)} placeholder="Observaciones del presidente o del comité..." />
          </div>
          <div>
            <label style={estiloLabel}>Firma Presidente (nombre)</label>
            <input style={estiloInput} value={encabezado.presidente_nombre} onChange={(e) => setEnc('presidente_nombre', e.target.value)} />
          </div>
          <div>
            <label style={estiloLabel}>Firma Secretario/a (nombre)</label>
            <input style={estiloInput} value={encabezado.secretario_nombre} onChange={(e) => setEnc('secretario_nombre', e.target.value)} />
          </div>
        </div>
      </div>

      {/* Botones */}
      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
        <button onClick={onCancelar} style={{ padding: '10px 20px', borderRadius: 9, border: '1px solid #e2e8f0', background: '#fff', color: '#64748b', fontSize: 13, cursor: 'pointer' }}>
          Cancelar
        </button>
        <button onClick={() => guardar('borrador')} disabled={guardando} style={{ padding: '10px 20px', borderRadius: 9, border: '1.5px solid #94a3b8', background: '#fff', color: '#64748b', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
          {guardando ? '...' : '✏ Guardar borrador'}
        </button>
        <button onClick={() => guardar('completa')} disabled={guardando || !quorumValido} style={{
          padding: '10px 24px', borderRadius: 9, border: 'none',
          background: quorumValido ? '#1e3a8a' : '#cbd5e1', color: '#fff',
          fontSize: 13, fontWeight: 700, cursor: quorumValido ? 'pointer' : 'not-allowed',
        }} title={!quorumValido ? 'Se requiere quórum mínimo para finalizar el acta' : ''}>
          {guardando ? '...' : '✅ Finalizar acta'}
        </button>
      </div>
    </div>
  );
}
