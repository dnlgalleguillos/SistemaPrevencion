import { useEffect, useState } from 'react';
import FormularioActa from './FormularioActa';
import { generarActaPDF } from '../../utils/generarActaPDF';

function formatFecha(f) {
  if (!f) return '—';
  const [y, m, d] = f.split('-');
  return `${d}/${m}/${y}`;
}

export default function ListadoActas({ nuevaActa, onNuevaActaUsada }) {
  const [actas, setActas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [vista, setVista] = useState('listado'); // 'listado' | 'formulario' | 'editar'
  const [actaEditId, setActaEditId] = useState(null);
  const [generandoPDF, setGenerandoPDF] = useState(null);

  const cargar = () => fetch('/api/cphs/actas').then((r) => r.json()).then((d) => { setActas(d); setCargando(false); });
  useEffect(() => { cargar(); }, []);

  useEffect(() => {
    if (nuevaActa) { setVista('formulario'); if (onNuevaActaUsada) onNuevaActaUsada(); }
  }, [nuevaActa]);

  const eliminar = async (id) => {
    if (!window.confirm('¿Eliminar esta acta? Esta acción no se puede deshacer.')) return;
    await fetch(`/api/cphs/actas/${id}`, { method: 'DELETE' });
    cargar();
  };

  const generarPDF = async (id) => {
    setGenerandoPDF(id);
    try {
      const res = await fetch(`/api/cphs/actas/${id}`);
      const acta = await res.json();
      generarActaPDF(acta);
    } catch (e) {
      alert('Error generando PDF: ' + e.message);
    } finally {
      setGenerandoPDF(null);
    }
  };

  if (vista === 'formulario' || vista === 'editar') {
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <button onClick={() => { setVista('listado'); setActaEditId(null); }} style={{ background: 'none', border: 'none', color: '#3b82f6', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
            ← Volver al listado
          </button>
          <span style={{ fontSize: 16, fontWeight: 800, color: '#1e293b' }}>
            {vista === 'editar' ? 'Editar acta' : 'Nueva acta de reunión'}
          </span>
        </div>
        <FormularioActa
          actaId={actaEditId}
          onGuardado={() => { setVista('listado'); setActaEditId(null); cargar(); }}
          onCancelar={() => { setVista('listado'); setActaEditId(null); }}
        />
      </div>
    );
  }

  if (cargando) return <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>Cargando actas...</div>;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button onClick={() => setVista('formulario')} style={{ padding: '9px 18px', borderRadius: 9, border: 'none', backgroundColor: '#1e3a8a', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
          + Nueva acta
        </button>
      </div>

      {actas.length === 0 && (
        <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8', fontSize: 14 }}>
          No hay actas registradas. Crea la primera acta del CPHS.
        </div>
      )}

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          {actas.length > 0 && (
            <thead>
              <tr style={{ backgroundColor: '#1e3a8a' }}>
                {['N° Acta', 'Tipo', 'Fecha', 'Quórum', 'Temas', 'Acuerdos', 'Estado', 'Acciones'].map((h) => (
                  <th key={h} style={{ padding: '10px 12px', textAlign: 'left', color: '#fff', fontSize: 12, fontWeight: 700 }}>{h}</th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {actas.map((acta, i) => (
              <tr key={acta.id} style={{ backgroundColor: i % 2 === 0 ? '#fff' : '#f8fafc', borderBottom: '1px solid #f1f5f9' }}>
                <td style={{ padding: '12px 12px', fontWeight: 800, color: '#1e3a8a' }}>N°{acta.numero_acta}</td>
                <td style={{ padding: '12px 12px' }}>
                  <span style={{
                    padding: '3px 9px', borderRadius: 99, fontSize: 11, fontWeight: 600,
                    backgroundColor: acta.tipo === 'ordinaria' ? '#eff6ff' : '#fef9c3',
                    color: acta.tipo === 'ordinaria' ? '#1e3a8a' : '#ca8a04',
                    border: `1px solid ${acta.tipo === 'ordinaria' ? '#bfdbfe' : '#fde047'}`,
                  }}>
                    {acta.tipo === 'ordinaria' ? 'Ordinaria' : '⚡ Extraordinaria'}
                  </span>
                </td>
                <td style={{ padding: '12px 12px', color: '#374151' }}>{formatFecha(acta.fecha_reunion)}</td>
                <td style={{ padding: '12px 12px' }}>
                  <span style={{ color: acta.quorum_valido ? '#16a34a' : '#dc2626', fontWeight: 700 }}>
                    {acta.quorum}/{acta.total_integrantes} {acta.quorum_valido ? '✓' : '✗'}
                  </span>
                </td>
                <td style={{ padding: '12px 12px', color: '#64748b' }}>{acta.total_temas}</td>
                <td style={{ padding: '12px 12px' }}>
                  <span style={{ fontSize: 12 }}>
                    {acta.total_acuerdos} total
                    {acta.acuerdos_implementados > 0 && (
                      <span style={{ color: '#16a34a', marginLeft: 4 }}>({acta.acuerdos_implementados} ✓)</span>
                    )}
                  </span>
                </td>
                <td style={{ padding: '12px 12px' }}>
                  <span style={{
                    padding: '3px 9px', borderRadius: 99, fontSize: 11, fontWeight: 700,
                    backgroundColor: acta.estado === 'completa' ? '#dcfce7' : '#fef9c3',
                    color: acta.estado === 'completa' ? '#16a34a' : '#ca8a04',
                  }}>
                    {acta.estado === 'completa' ? '✓ Completa' : '✏ Borrador'}
                  </span>
                </td>
                <td style={{ padding: '12px 12px' }}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      onClick={() => { setActaEditId(acta.id); setVista('editar'); }}
                      style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid #bfdbfe', background: '#eff6ff', color: '#1e3a8a', fontSize: 12, cursor: 'pointer' }}
                      title="Editar"
                    >✏</button>
                    <button
                      onClick={() => generarPDF(acta.id)}
                      disabled={generandoPDF === acta.id}
                      style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid #86efac', background: '#f0fdf4', color: '#16a34a', fontSize: 12, cursor: 'pointer' }}
                      title="Generar PDF"
                    >
                      {generandoPDF === acta.id ? '⏳' : '📄 PDF'}
                    </button>
                    <button
                      onClick={() => eliminar(acta.id)}
                      style={{ padding: '4px 10px', borderRadius: 6, border: '1px solid #fca5a5', background: '#fff', color: '#dc2626', fontSize: 12, cursor: 'pointer' }}
                      title="Eliminar"
                    >🗑</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
