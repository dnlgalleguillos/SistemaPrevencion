import { useEffect, useState } from 'react';
import ModalIntegrante from './ModalIntegrante';

const ROL_LABELS = { presidente: 'Presidente', secretario: 'Secretario/a', titular: 'Titular', suplente: 'Suplente' };
const DIAS_ALERTA = 60;

function diasHasta(fecha) {
  if (!fecha) return null;
  const diff = new Date(fecha) - new Date();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function formatFecha(f) {
  if (!f) return '—';
  const [y, m, d] = f.split('-');
  return `${d}/${m}/${y}`;
}

function Avatar({ nombre, color }) {
  return (
    <div style={{
      width: 36, height: 36, borderRadius: '50%',
      backgroundColor: color + '22', border: `2px solid ${color}44`,
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 14, fontWeight: 800, color, flexShrink: 0,
    }}>
      {nombre?.[0]?.toUpperCase() || '?'}
    </div>
  );
}

function FilaIntegrante({ integrante, onEditar, onEliminar }) {
  const diasRestantes = diasHasta(integrante.fecha_termino);
  const proxVencer = diasRestantes !== null && diasRestantes > 0 && diasRestantes <= DIAS_ALERTA;
  const vencido = diasRestantes !== null && diasRestantes <= 0;
  const color = integrante.tipo === 'empresa' ? '#1e3a8a' : '#7c3aed';

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
      borderBottom: '1px solid #f1f5f9', flexWrap: 'wrap',
      backgroundColor: vencido ? '#fef2f2' : '#fff',
      transition: 'background 0.15s',
    }}>
      <Avatar nombre={integrante.nombre} color={color} />

      <div style={{ flex: 1, minWidth: 180 }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>{integrante.nombre}</div>
        <div style={{ fontSize: 12, color: '#64748b' }}>{integrante.cargo_empresa} · {integrante.rut}</div>
      </div>

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
        {/* Rol badge */}
        <span style={{
          padding: '3px 9px', borderRadius: 99, fontSize: 11, fontWeight: 700,
          backgroundColor: color + '18', border: `1px solid ${color}33`, color,
        }}>
          {ROL_LABELS[integrante.rol_cphs] || integrante.rol_cphs}
        </span>

        {/* Mandato */}
        <span style={{ fontSize: 11, color: '#94a3b8' }}>
          {formatFecha(integrante.fecha_inicio)} → {formatFecha(integrante.fecha_termino)}
        </span>

        {/* Estado mandato */}
        {vencido && (
          <span style={{ padding: '3px 8px', borderRadius: 99, fontSize: 11, fontWeight: 700, backgroundColor: '#fef2f2', border: '1px solid #fca5a5', color: '#dc2626' }}>
            ⚠ Vencido
          </span>
        )}
        {proxVencer && !vencido && (
          <span style={{ padding: '3px 8px', borderRadius: 99, fontSize: 11, fontWeight: 700, backgroundColor: '#fef9c3', border: '1px solid #fde047', color: '#ca8a04' }}>
            ⏰ Vence en {diasRestantes}d
          </span>
        )}
        {!vencido && !proxVencer && (
          <span style={{ padding: '3px 8px', borderRadius: 99, fontSize: 11, fontWeight: 600, backgroundColor: '#dcfce7', border: '1px solid #86efac', color: '#16a34a' }}>
            Vigente
          </span>
        )}
      </div>

      <div style={{ display: 'flex', gap: 4 }}>
        <button onClick={() => onEditar(integrante)} style={{ padding: '5px 10px', borderRadius: 6, border: '1px solid #e2e8f0', background: '#fff', fontSize: 12, cursor: 'pointer', color: '#64748b' }}>✏</button>
        <button onClick={() => onEliminar(integrante.id)} style={{ padding: '5px 10px', borderRadius: 6, border: '1px solid #fca5a5', background: '#fff', fontSize: 12, cursor: 'pointer', color: '#dc2626' }}>🗑</button>
      </div>
    </div>
  );
}

function SeccionIntegrantes({ titulo, icono, integrantes, onEditar, onEliminar, color }) {
  return (
    <div style={{ backgroundColor: '#fff', borderRadius: 12, marginBottom: 16, border: `1.5px solid ${color}22`, overflow: 'hidden', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
      <div style={{ padding: '12px 16px', backgroundColor: color + '0d', borderBottom: `1px solid ${color}22` }}>
        <div style={{ fontSize: 13, fontWeight: 800, color }}>
          {icono} {titulo} ({integrantes.filter((i) => i.es_titular).length} titulares · {integrantes.filter((i) => !i.es_titular).length} suplentes)
        </div>
      </div>

      {integrantes.length === 0 ? (
        <div style={{ padding: 20, color: '#94a3b8', fontSize: 13, textAlign: 'center' }}>Sin integrantes registrados.</div>
      ) : (
        <>
          <div style={{ padding: '8px 16px 2px', fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Titulares</div>
          {integrantes.filter((i) => i.es_titular).map((i) => (
            <FilaIntegrante key={i.id} integrante={i} onEditar={onEditar} onEliminar={onEliminar} />
          ))}
          <div style={{ padding: '8px 16px 2px', fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Suplentes</div>
          {integrantes.filter((i) => !i.es_titular).map((i) => (
            <FilaIntegrante key={i.id} integrante={i} onEditar={onEditar} onEliminar={onEliminar} />
          ))}
        </>
      )}
    </div>
  );
}

export default function TablaIntegrantes() {
  const [integrantes, setIntegrantes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [modal, setModal] = useState(null); // null | 'nuevo' | objeto integrante

  const cargar = () => fetch('/api/cphs/integrantes').then((r) => r.json()).then((d) => { setIntegrantes(d); setCargando(false); });
  useEffect(() => { cargar(); }, []);

  const guardar = async (datos) => {
    if (modal?.id) {
      await fetch(`/api/cphs/integrantes/${modal.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) });
    } else {
      await fetch('/api/cphs/integrantes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(datos) });
    }
    setModal(null);
    cargar();
  };

  const eliminar = async (id) => {
    if (!window.confirm('¿Eliminar este integrante?')) return;
    await fetch(`/api/cphs/integrantes/${id}`, { method: 'DELETE' });
    cargar();
  };

  const proxVencer = integrantes.filter((i) => {
    const d = diasHasta(i.fecha_termino);
    return d !== null && d > 0 && d <= DIAS_ALERTA;
  });

  const empresa = integrantes.filter((i) => i.tipo === 'empresa');
  const trabajadores = integrantes.filter((i) => i.tipo === 'trabajador');

  if (cargando) return <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>Cargando integrantes...</div>;

  return (
    <div>
      {/* Banner estructural */}
      <div style={{
        backgroundColor: '#eff6ff', borderLeft: '4px solid #1e3a8a',
        borderRadius: 10, padding: '12px 18px', marginBottom: 16,
        fontSize: 13, color: '#1e3a8a', lineHeight: 1.7,
      }}>
        El CPHS debe tener <strong>igual número</strong> de representantes de la empresa y de los trabajadores.
        Mínimo 3 por cada parte para empresas entre 25–999 trabajadores. <strong>Duración del cargo: 2 años.</strong> DS N°54
      </div>

      {/* Alerta de mandatos por vencer */}
      {proxVencer.length > 0 && (
        <div style={{
          backgroundColor: '#fef9c3', border: '1.5px solid #fde047', borderRadius: 10,
          padding: '12px 16px', marginBottom: 16, fontSize: 13, color: '#854d0e',
          display: 'flex', gap: 10, alignItems: 'center',
        }}>
          <span style={{ fontSize: 18 }}>⚠️</span>
          <div>
            <strong>{proxVencer.length} integrante{proxVencer.length > 1 ? 's' : ''} con mandato próximo a vencer.</strong>{' '}
            Iniciar proceso de elección con anticipación.
          </div>
        </div>
      )}

      {/* Botón agregar */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
        <button
          onClick={() => setModal('nuevo')}
          style={{
            padding: '9px 18px', borderRadius: 9, border: 'none',
            backgroundColor: '#1e3a8a', color: '#fff', fontSize: 13, fontWeight: 700, cursor: 'pointer',
          }}
        >
          + Agregar integrante
        </button>
      </div>

      <SeccionIntegrantes
        titulo="Representantes de la Empresa"
        icono="🏢"
        color="#1e3a8a"
        integrantes={empresa}
        onEditar={setModal}
        onEliminar={eliminar}
      />
      <SeccionIntegrantes
        titulo="Representantes de los Trabajadores"
        icono="👷"
        color="#7c3aed"
        integrantes={trabajadores}
        onEditar={setModal}
        onEliminar={eliminar}
      />

      {modal && (
        <ModalIntegrante
          integrante={modal === 'nuevo' ? null : modal}
          onGuardar={guardar}
          onCerrar={() => setModal(null)}
        />
      )}
    </div>
  );
}
