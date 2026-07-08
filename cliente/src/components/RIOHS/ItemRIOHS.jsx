import { useState } from 'react';
import { Link } from 'react-router-dom';
import ModalSubirArchivo from './ModalSubirArchivo';
import ArchivoAdjunto from './ArchivoAdjunto';

const CONFIG = {
  1: {
    icono: '🕐', color: '#3b82f6',
    descripcion: 'Detalle de todos los turnos, horarios y jornadas de trabajo vigentes en la tienda, incluyendo turnos rotativos, part-time y jornada reducida (Ley 40 horas).',
  },
  2: {
    icono: '👥', color: '#8b5cf6',
    descripcion: 'Listado actualizado de todos los cargos de la empresa con sus funciones, responsabilidades y dependencias jerárquicas.',
  },
  3: {
    icono: '🏥', color: '#0ea5e9',
    descripcion: 'Incorporación de los protocolos vigentes: TMERT-EESS, CEAL-SM/SUSESO, PREXOR, MMC (Ley 20.949), Radiación UV (Ley 20.096) y PLANESI.',
    linkMinsal: true,
  },
  4: {
    icono: '⚠️', color: '#f59e0b',
    descripcion: 'Descripción de los riesgos presentes en cada área y puesto de trabajo, medidas preventivas aplicadas y métodos de trabajo seguro. Base: Matriz IPER DS N°44.',
  },
  5: {
    icono: '📝', color: '#22c55e',
    descripcion: 'Listado específico de riesgos por cargo con el formulario de recepción firmado por cada trabajador al momento del ingreso (ODI). Evidencia del cumplimiento del Art. 21 DS N°44.',
  },
  6: {
    icono: '🛡️', color: '#ec4899',
    descripcion: 'Protocolo de prevención del acoso laboral, acoso sexual y violencia en el trabajo según Ley 21.643 vigente desde agosto 2024. Debe estar incorporado al RIOHS y difundido a toda la dotación.',
    badgeExtra: { texto: 'Ley 21.643 vigente', bg: '#fdf2f8', color: '#be185d' },
  },
  7: {
    icono: '🔍', color: '#f43f5e',
    descripcion: 'Procedimiento formal para la investigación de denuncias de acoso laboral y sexual: plazos, responsables, confidencialidad, medidas de resguardo y sanciones.',
    datoClave: '⏱️ Plazo máximo investigación: 30 días hábiles',
  },
  8: {
    icono: '🚫', color: '#ef4444',
    descripcion: 'Política de tolerancia cero al consumo de alcohol y drogas en el lugar de trabajo, procedimiento de control, consecuencias y programa de apoyo. Base legal: Art. 184 Código del Trabajo.',
  },
};

function estadoBadge(estado) {
  if (estado === 'vigente') return { texto: 'VIGENTE', bg: '#dcfce7', color: '#166534' };
  if (estado === 'vencido') return { texto: 'VENCIDO', bg: '#fee2e2', color: '#991b1b' };
  return { texto: 'PENDIENTE', bg: '#fef3c7', color: '#92400e' };
}

function cardEstilo(estado, colorAccento) {
  if (estado === 'vigente') return { bg: '#f0fdf4', borde: '#22c55e' };
  if (estado === 'vencido') return { bg: '#fff5f5', borde: '#ef4444' };
  return { bg: '#ffffff', borde: colorAccento + '33' };
}

function formatFecha(fecha) {
  if (!fecha) return null;
  const [y, m, d] = fecha.split('-');
  return `${d}/${m}/${y}`;
}

export default function ItemRIOHS({ item, onActualizar, onRecargar }) {
  const cfg = CONFIG[item.numero] || {};
  const esVigente = item.estado === 'vigente';
  const esVencido = item.estado === 'vencido';
  const badge = estadoBadge(item.estado);
  const estilo = cardEstilo(item.estado, cfg.color || '#94a3b8');
  const tieneArchivo = Boolean(item.archivo_id);

  const apiEndpoint = `/api/riohs/items/${item.id}`;

  // Modal: marcar como vigente (sin archivo)
  const [modalVigente, setModalVigente] = useState(false);
  const [formVig, setFormVig] = useState({ fecha_actualizacion: '', observaciones: '' });

  // Modal: ver/editar metadatos del documento (texto)
  const [modalDoc, setModalDoc] = useState(false);
  const [formDoc, setFormDoc] = useState({
    url_documento: '', fecha_vencimiento: '', version: '', responsable: '', observaciones: '',
  });

  // Modal: subir archivo
  const [modalSubir, setModalSubir] = useState(false);
  const [guardando, setGuardando] = useState(false);

  const hoy = new Date().toISOString().split('T')[0];

  const handleToggle = () => {
    if (esVigente) {
      onActualizar(item.id, { estado: 'pendiente', fecha_actualizacion: null, observaciones: null });
    } else {
      setFormVig({ fecha_actualizacion: hoy, observaciones: item.observaciones || '' });
      setModalVigente(true);
    }
  };

  const guardarVigente = async () => {
    if (!formVig.fecha_actualizacion) return;
    setGuardando(true);
    await onActualizar(item.id, { estado: 'vigente', ...formVig });
    setGuardando(false);
    setModalVigente(false);
  };

  const abrirModalDoc = () => {
    setFormDoc({
      url_documento: item.url_documento || '',
      fecha_vencimiento: item.fecha_vencimiento || '',
      version: item.version || '',
      responsable: item.responsable || '',
      observaciones: item.observaciones || '',
    });
    setModalDoc(true);
  };

  const guardarDoc = async () => {
    setGuardando(true);
    await onActualizar(item.id, formDoc);
    setGuardando(false);
    setModalDoc(false);
  };

  const handleArchivoSubido = () => {
    onRecargar();
  };

  return (
    <>
      {/* Card del ítem */}
      <div style={{
        backgroundColor: estilo.bg,
        borderLeft: `4px solid ${estilo.borde}`,
        borderRadius: 10,
        padding: '18px 20px',
        marginBottom: 12,
        boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
      }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          {/* Checkbox */}
          <button
            onClick={handleToggle}
            title={esVigente ? 'Marcar como pendiente' : 'Marcar como vigente'}
            style={{
              width: 28, height: 28, borderRadius: 6, border: `2px solid ${cfg.color || '#94a3b8'}`,
              backgroundColor: esVigente ? (cfg.color || '#22c55e') : '#ffffff',
              cursor: 'pointer', flexShrink: 0, marginTop: 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'all 0.15s ease',
            }}
          >
            {esVigente && <span style={{ color: '#fff', fontSize: 14, fontWeight: 700 }}>✓</span>}
            {esVencido && !esVigente && <span style={{ color: '#ef4444', fontSize: 14 }}>!</span>}
          </button>

          {/* Ícono emoji */}
          <span style={{ fontSize: 22, flexShrink: 0, marginTop: 1 }}>{cfg.icono}</span>

          {/* Contenido */}
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
              <span style={{ fontSize: 15, fontWeight: 700, color: '#1e293b' }}>
                {item.numero}. {item.titulo}
              </span>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                {cfg.badgeExtra && (
                  <span style={{
                    backgroundColor: cfg.badgeExtra.bg, color: cfg.badgeExtra.color,
                    fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 99,
                  }}>
                    {cfg.badgeExtra.texto}
                  </span>
                )}
                <span style={{
                  backgroundColor: badge.bg, color: badge.color,
                  fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 99,
                }}>
                  {badge.texto}
                </span>
              </div>
            </div>

            <p style={{ fontSize: 13, color: '#475569', margin: '8px 0 0', lineHeight: 1.6 }}>
              {cfg.descripcion}
            </p>

            {cfg.datoClave && (
              <div style={{
                backgroundColor: '#fff1f2', border: '1px solid #fecdd3',
                borderRadius: 8, padding: '8px 12px', marginTop: 10,
                fontSize: 13, color: '#be123c', fontWeight: 600,
              }}>
                {cfg.datoClave}
              </div>
            )}

            {cfg.linkMinsal && (
              <Link to="/minsal" style={{
                display: 'inline-block', marginTop: 8,
                fontSize: 13, color: '#0ea5e9', fontWeight: 600, textDecoration: 'none',
              }}>
                Ver módulo MINSAL →
              </Link>
            )}

            {/* Archivo adjunto actual */}
            {tieneArchivo && (
              <ArchivoAdjunto
                archivo={item}
                apiEndpoint={apiEndpoint}
                historialEndpoint={`${apiEndpoint}/historial`}
                nombre={`${item.numero}. ${item.titulo}`}
                onEliminado={onRecargar}
                onActualizarArchivo={() => setModalSubir(true)}
              />
            )}

            {/* Fila inferior: fecha + botones */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 12, flexWrap: 'wrap', gap: 8 }}>
              <span style={{ fontSize: 12, color: '#94a3b8' }}>
                {item.fecha_actualizacion
                  ? `Última actualización: ${formatFecha(item.fecha_actualizacion)}`
                  : 'Sin fecha de actualización'}
              </span>

              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {/* Botón subir archivo (siempre visible) */}
                <button
                  onClick={() => setModalSubir(true)}
                  style={{
                    padding: '6px 14px', borderRadius: 8,
                    border: '1.5px solid #3b82f6', backgroundColor: '#ffffff',
                    color: '#3b82f6', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                    transition: 'background 0.12s ease',
                  }}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#eff6ff'; }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; }}
                >
                  📎 {tieneArchivo ? 'Actualizar archivo' : 'Subir archivo'}
                </button>

                {esVigente ? (
                  <button
                    onClick={abrirModalDoc}
                    style={{
                      padding: '6px 14px', borderRadius: 6, border: `1.5px solid ${cfg.color || '#22c55e'}`,
                      backgroundColor: 'transparent', color: cfg.color || '#22c55e',
                      fontSize: 13, fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    Ver detalles
                  </button>
                ) : (
                  <button
                    onClick={() => { setFormVig({ fecha_actualizacion: hoy, observaciones: '' }); setModalVigente(true); }}
                    style={{
                      padding: '6px 14px', borderRadius: 6, border: 'none',
                      backgroundColor: cfg.color || '#64748b', color: '#ffffff',
                      fontSize: 13, fontWeight: 600, cursor: 'pointer',
                    }}
                  >
                    Marcar como vigente
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Subir archivo */}
      {modalSubir && (
        <ModalSubirArchivo
          nombre={`${item.numero}. ${item.titulo}`}
          apiEndpoint={apiEndpoint}
          onSubido={handleArchivoSubido}
          onCerrar={() => setModalSubir(false)}
        />
      )}

      {/* Modal: Marcar como vigente (sin archivo) */}
      {modalVigente && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 50,
          backgroundColor: 'rgba(0,0,0,0.45)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
        }}>
          <div style={{
            backgroundColor: '#ffffff', borderRadius: 14, padding: 28,
            width: '100%', maxWidth: 460, boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1e3a8a', margin: 0 }}>
                {cfg.icono} Marcar como vigente
              </h3>
              <button onClick={() => setModalVigente(false)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: '#94a3b8' }}>✕</button>
            </div>
            <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20 }}>
              <strong>{item.numero}. {item.titulo}</strong>
            </p>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
              Fecha de actualización *
            </label>
            <input
              type="date"
              value={formVig.fecha_actualizacion}
              onChange={(e) => setFormVig((f) => ({ ...f, fecha_actualizacion: e.target.value }))}
              style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #d1d5db', fontSize: 14, marginBottom: 16, boxSizing: 'border-box' }}
            />
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>
              Observaciones (opcional)
            </label>
            <textarea
              rows={3}
              value={formVig.observaciones}
              onChange={(e) => setFormVig((f) => ({ ...f, observaciones: e.target.value }))}
              placeholder="Versión, responsable u otros detalles..."
              style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #d1d5db', fontSize: 13, resize: 'vertical', marginBottom: 20, boxSizing: 'border-box', fontFamily: 'inherit' }}
            />
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setModalVigente(false)} style={{ padding: '9px 20px', borderRadius: 8, border: '1.5px solid #e2e8f0', background: '#f8fafc', color: '#64748b', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>
                Cancelar
              </button>
              <button
                onClick={guardarVigente}
                disabled={!formVig.fecha_actualizacion || guardando}
                style={{ padding: '9px 20px', borderRadius: 8, border: 'none', backgroundColor: formVig.fecha_actualizacion ? '#22c55e' : '#d1d5db', color: '#ffffff', fontWeight: 700, fontSize: 14, cursor: formVig.fecha_actualizacion ? 'pointer' : 'not-allowed' }}
              >
                {guardando ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Ver/editar metadatos del documento */}
      {modalDoc && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 50, backgroundColor: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
          <div style={{ backgroundColor: '#ffffff', borderRadius: 14, padding: 28, width: '100%', maxWidth: 500, boxShadow: '0 8px 32px rgba(0,0,0,0.18)', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#1e3a8a', margin: 0 }}>{cfg.icono} Detalles del documento</h3>
              <button onClick={() => setModalDoc(false)} style={{ background: 'none', border: 'none', fontSize: 18, cursor: 'pointer', color: '#94a3b8' }}>✕</button>
            </div>
            <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20 }}>{item.numero}. {item.titulo}</p>
            {[
              { label: 'URL o nombre del archivo', key: 'url_documento', placeholder: 'https://... o nombre del archivo' },
              { label: 'Fecha de vigencia del documento', key: 'fecha_vencimiento', tipo: 'date' },
              { label: 'Versión del documento', key: 'version', placeholder: 'Ej: v2.1' },
              { label: 'Responsable de mantención', key: 'responsable', placeholder: 'Nombre del responsable' },
            ].map(({ label, key, tipo, placeholder }) => (
              <div key={key} style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 5 }}>{label}</label>
                <input
                  type={tipo || 'text'}
                  value={formDoc[key]}
                  onChange={(e) => setFormDoc((f) => ({ ...f, [key]: e.target.value }))}
                  placeholder={placeholder}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #d1d5db', fontSize: 13, boxSizing: 'border-box' }}
                />
              </div>
            ))}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 5 }}>Observaciones</label>
              <textarea rows={3} value={formDoc.observaciones} onChange={(e) => setFormDoc((f) => ({ ...f, observaciones: e.target.value }))} placeholder="Notas adicionales..." style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #d1d5db', fontSize: 13, resize: 'vertical', boxSizing: 'border-box', fontFamily: 'inherit' }} />
            </div>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setModalDoc(false)} style={{ padding: '9px 20px', borderRadius: 8, border: '1.5px solid #e2e8f0', background: '#f8fafc', color: '#64748b', fontWeight: 600, fontSize: 14, cursor: 'pointer' }}>Cerrar</button>
              <button onClick={guardarDoc} disabled={guardando} style={{ padding: '9px 20px', borderRadius: 8, border: 'none', backgroundColor: '#1e3a8a', color: '#ffffff', fontWeight: 700, fontSize: 14, cursor: 'pointer' }}>
                {guardando ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
