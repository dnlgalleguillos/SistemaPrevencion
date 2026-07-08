import { useRef, useState } from 'react';
import { useSubirArchivo } from '../../hooks/useSubirArchivo';

const TIPOS_MIME = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

const EXTENSIONES_LEGIBLES = '.pdf, .doc, .docx, .xls, .xlsx';
const MAX_BYTES = 10 * 1024 * 1024;

function iconoPorTipo(mimetype) {
  if (!mimetype) return '📎';
  if (mimetype === 'application/pdf') return '📄';
  if (mimetype.includes('word')) return '📝';
  if (mimetype.includes('excel') || mimetype.includes('spreadsheet')) return '📊';
  return '📎';
}

function labelTipo(mimetype) {
  if (!mimetype) return 'Documento';
  if (mimetype === 'application/pdf') return 'PDF';
  if (mimetype.includes('word')) return 'Word';
  if (mimetype.includes('excel') || mimetype.includes('spreadsheet')) return 'Excel';
  return 'Documento';
}

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ModalSubirArchivo({ nombre, apiEndpoint, onSubido, onCerrar }) {
  const inputRef = useRef(null);
  const [archivo, setArchivo] = useState(null);
  const [arrastrando, setArrastrando] = useState(false);
  const [errorLocal, setErrorLocal] = useState('');
  const [exito, setExito] = useState(false);
  const [form, setForm] = useState({ version: '', fecha_vigencia: '', observaciones: '' });

  const { subirArchivo, subiendo, progreso, error: errorHook, resetProgreso } = useSubirArchivo(apiEndpoint);

  function validar(file) {
    if (!file) return 'Debes seleccionar un archivo';
    if (!TIPOS_MIME.includes(file.type)) return 'Solo se permiten archivos PDF, Word o Excel';
    if (file.size > MAX_BYTES) return 'El archivo supera el tamaño máximo de 10 MB';
    return '';
  }

  function seleccionarArchivo(file) {
    const err = validar(file);
    if (err) { setErrorLocal(err); return; }
    setErrorLocal('');
    resetProgreso();
    setArchivo(file);
  }

  const onInputChange = (e) => {
    if (e.target.files[0]) seleccionarArchivo(e.target.files[0]);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setArrastrando(false);
    if (e.dataTransfer.files[0]) seleccionarArchivo(e.dataTransfer.files[0]);
  };

  const onDragOver = (e) => { e.preventDefault(); setArrastrando(true); };
  const onDragLeave = () => setArrastrando(false);

  const handleSubir = async () => {
    const err = validar(archivo);
    if (err) { setErrorLocal(err); return; }

    try {
      const resultado = await subirArchivo(archivo, form);
      setExito(true);
      setTimeout(() => {
        onSubido(resultado);
        onCerrar();
      }, 1500);
    } catch {
      // errorHook ya tiene el mensaje
    }
  };

  const errorVisible = errorLocal || errorHook;

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 60,
        backgroundColor: 'rgba(0,0,0,0.5)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
      }}
      onClick={(e) => { if (e.target === e.currentTarget) onCerrar(); }}
    >
      <div style={{
        backgroundColor: '#ffffff', borderRadius: 16, padding: 28,
        width: '100%', maxWidth: 480, maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 16px 48px rgba(0,0,0,0.22)',
      }}>
        {/* Cabecera */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', margin: 0 }}>
            📎 Subir documento
          </h3>
          <button
            onClick={onCerrar}
            style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#94a3b8', lineHeight: 1 }}
          >
            ✕
          </button>
        </div>
        <p style={{ fontSize: 14, color: '#64748b', marginBottom: 20 }}>{nombre}</p>

        {/* Zona drag & drop */}
        <div
          onDrop={onDrop}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onClick={() => !archivo && inputRef.current?.click()}
          style={{
            border: `2px dashed ${arrastrando ? '#1e3a8a' : '#93c5fd'}`,
            backgroundColor: arrastrando ? '#dbeafe' : '#eff6ff',
            borderRadius: 12, padding: '24px 20px', marginBottom: 16,
            textAlign: 'center', cursor: archivo ? 'default' : 'pointer',
            transition: 'all 0.15s ease',
          }}
        >
          {!archivo ? (
            <>
              <div style={{ fontSize: 32, marginBottom: 10 }}>☁️</div>
              <p style={{ fontSize: 14, color: '#64748b', margin: '0 0 8px' }}>
                {arrastrando ? 'Suelta el archivo aquí' : 'Arrastra tu archivo aquí'}
              </p>
              <p style={{ fontSize: 13, color: '#94a3b8', margin: '0 0 14px' }}>o</p>
              <button
                onClick={(e) => { e.stopPropagation(); inputRef.current?.click(); }}
                style={{
                  padding: '8px 20px', borderRadius: 8,
                  border: '1.5px solid #3b82f6', backgroundColor: '#ffffff',
                  color: '#3b82f6', fontSize: 13, fontWeight: 600, cursor: 'pointer',
                }}
              >
                Seleccionar archivo
              </button>
              <p style={{ fontSize: 12, color: '#94a3b8', margin: '12px 0 0' }}>
                PDF · Word · Excel · Máximo 10 MB
              </p>
            </>
          ) : (
            /* Preview del archivo seleccionado */
            <div style={{
              backgroundColor: '#f8fafc', border: '1px solid #e2e8f0',
              borderRadius: 8, padding: '12px 16px',
              display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left',
            }}>
              <span style={{ fontSize: 26 }}>{iconoPorTipo(archivo.type)}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {archivo.name}
                </div>
                <div style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                  {formatBytes(archivo.size)} · {labelTipo(archivo.type)}
                </div>
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); setArchivo(null); resetProgreso(); }}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: 16, color: '#94a3b8', padding: 4, flexShrink: 0,
                }}
                title="Quitar archivo"
              >
                ✕
              </button>
            </div>
          )}
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={EXTENSIONES_LEGIBLES}
          onChange={onInputChange}
          style={{ display: 'none' }}
        />

        {/* Barra de progreso */}
        {subiendo && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ backgroundColor: '#e2e8f0', borderRadius: 99, height: 6, overflow: 'hidden' }}>
              <div style={{
                width: `${progreso}%`, backgroundColor: '#3b82f6',
                height: '100%', borderRadius: 99,
                transition: 'width 0.2s ease',
              }} />
            </div>
            <p style={{ fontSize: 12, color: '#64748b', marginTop: 6, textAlign: 'center' }}>
              Subiendo... {progreso}%
            </p>
          </div>
        )}

        {/* Mensaje de éxito */}
        {exito && (
          <div style={{
            backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0',
            borderRadius: 8, padding: '10px 16px', marginBottom: 16,
            fontSize: 13, color: '#166534', fontWeight: 600, textAlign: 'center',
          }}>
            ✅ Documento subido correctamente
          </div>
        )}

        {/* Error */}
        {errorVisible && !exito && (
          <div style={{
            backgroundColor: '#fff5f5', border: '1px solid #fecaca',
            borderRadius: 8, padding: '10px 16px', marginBottom: 16,
            fontSize: 13, color: '#991b1b',
          }}>
            {errorVisible}
          </div>
        )}

        {/* Campos del formulario */}
        {[
          { label: 'Versión del documento', key: 'version', tipo: 'text', placeholder: 'Ej: v2.1' },
          { label: 'Fecha de vigencia', key: 'fecha_vigencia', tipo: 'date', placeholder: '' },
        ].map(({ label, key, tipo, placeholder }) => (
          <div key={key} style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 5 }}>
              {label}
            </label>
            <input
              type={tipo}
              value={form[key]}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              placeholder={placeholder}
              style={{
                width: '100%', padding: '9px 12px', borderRadius: 8,
                border: '1.5px solid #d1d5db', fontSize: 13, boxSizing: 'border-box',
              }}
            />
          </div>
        ))}

        <div style={{ marginBottom: 22 }}>
          <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 5 }}>
            Observaciones
          </label>
          <textarea
            rows={2}
            value={form.observaciones}
            onChange={(e) => setForm((f) => ({ ...f, observaciones: e.target.value }))}
            placeholder="Notas adicionales..."
            style={{
              width: '100%', padding: '9px 12px', borderRadius: 8,
              border: '1.5px solid #d1d5db', fontSize: 13, resize: 'vertical',
              boxSizing: 'border-box', fontFamily: 'inherit',
            }}
          />
        </div>

        {/* Botones */}
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button
            onClick={onCerrar}
            disabled={subiendo}
            style={{
              padding: '10px 22px', borderRadius: 8,
              border: '1.5px solid #e2e8f0', background: '#f8fafc',
              color: '#64748b', fontWeight: 600, fontSize: 14, cursor: 'pointer',
            }}
          >
            Cancelar
          </button>
          <button
            onClick={handleSubir}
            disabled={subiendo || exito}
            style={{
              padding: '10px 22px', borderRadius: 8, border: 'none',
              backgroundColor: subiendo || exito ? '#93c5fd' : '#3b82f6',
              color: '#ffffff', fontWeight: 700, fontSize: 14,
              cursor: subiendo || exito ? 'not-allowed' : 'pointer',
            }}
          >
            {subiendo ? 'Subiendo...' : exito ? '✅ Listo' : 'Subir documento'}
          </button>
        </div>
      </div>
    </div>
  );
}
