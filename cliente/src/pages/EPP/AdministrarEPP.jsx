import { useEffect, useState } from 'react';
import axios from 'axios';
import { HardHat, Package, AlertTriangle, AlertOctagon, Plus } from 'lucide-react';
import InventarioEPP from '../../components/EPP/InventarioEPP';
import HistorialEntregas from '../../components/EPP/HistorialEntregas';
import ModalEntrega from '../../components/EPP/ModalEntrega';

const API = 'http://localhost:4000/api/epp';

function CardResumen({ icono, titulo, valor, color, bgColor }) {
  return (
    <div style={{
      backgroundColor: '#fff', borderRadius: 12, padding: '20px 24px',
      boxShadow: '0 1px 4px rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', gap: 16,
      borderLeft: `4px solid ${color}`,
    }}>
      <div style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: bgColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {icono}
      </div>
      <div>
        <p style={{ fontSize: 13, color: '#6b7280', margin: 0 }}>{titulo}</p>
        <p style={{ fontSize: 28, fontWeight: 700, color: '#1e293b', margin: 0 }}>{valor}</p>
      </div>
    </div>
  );
}

export default function AdministrarEPP() {
  const [inventario, setInventario] = useState([]);
  const [entregas, setEntregas] = useState([]);
  const [resumen, setResumen] = useState({ totalInventario: 0, entregasMes: 0, proxVencer: 0, sinEPP: 0 });
  const [tab, setTab] = useState('inventario');
  const [modalAbierto, setModalAbierto] = useState(false);

  async function cargar() {
    const [inv, ent, res] = await Promise.all([
      axios.get(`${API}/inventario`),
      axios.get(`${API}/entregas`),
      axios.get(`${API}/resumen`),
    ]);
    setInventario(inv.data);
    setEntregas(ent.data);
    setResumen(res.data);
  }

  useEffect(() => { cargar(); }, []);

  function onGuardado() {
    setModalAbierto(false);
    cargar();
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 24, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e3a8a', margin: 0 }}>
            Administración de EPP
          </h1>
          <p style={{ fontSize: 14, color: '#6b7280', margin: '4px 0 0' }}>
            Equipos de Protección Personal
          </p>
        </div>
        <button
          onClick={() => setModalAbierto(true)}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '10px 20px', borderRadius: 10, border: 'none',
            backgroundColor: '#1e3a8a', color: '#fff', fontWeight: 600,
            fontSize: 14, cursor: 'pointer',
          }}
        >
          <Plus size={16} /> Registrar entrega
        </button>
      </div>

      {/* Banner Calama */}
      <div style={{
        backgroundColor: '#fef3c7', border: '1px solid #f59e0b',
        borderRadius: 10, padding: '12px 18px', marginBottom: 24,
        fontSize: 14, color: '#92400e', lineHeight: 1.5,
      }}>
        <strong>📍 Calama - Alta radiación UV:</strong> El protector solar FPS 50+ y lentes UV son obligatorios
        para trabajadores expuestos al exterior (andén de carga, estacionamiento). Ver <strong>Ley 20.096</strong>.
      </div>

      {/* Cards de resumen */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, marginBottom: 28 }}>
        <CardResumen
          icono={<span style={{ fontSize: 22 }}>👷</span>}
          titulo="Total EPP en inventario"
          valor={resumen.totalInventario}
          color="#3b82f6" bgColor="#eff6ff"
        />
        <CardResumen
          icono={<span style={{ fontSize: 22 }}>📦</span>}
          titulo="Entregas este mes"
          valor={resumen.entregasMes}
          color="#22c55e" bgColor="#f0fdf4"
        />
        <CardResumen
          icono={<span style={{ fontSize: 22 }}>⚠️</span>}
          titulo="EPP próximos a vencer"
          valor={resumen.proxVencer}
          color="#f97316" bgColor="#fff7ed"
        />
        <CardResumen
          icono={<span style={{ fontSize: 22 }}>🚨</span>}
          titulo="Entregas vencidas"
          valor={resumen.sinEPP}
          color="#ef4444" bgColor="#fef2f2"
        />
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, borderBottom: '2px solid #e5e7eb', marginBottom: 20 }}>
        {[
          { key: 'inventario', label: 'Inventario EPP' },
          { key: 'entregas',   label: 'Historial de entregas' },
        ].map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            style={{
              padding: '10px 20px', border: 'none', background: 'none',
              fontWeight: 600, fontSize: 14, cursor: 'pointer',
              color: tab === t.key ? '#1e3a8a' : '#6b7280',
              borderBottom: tab === t.key ? '2px solid #1e3a8a' : '2px solid transparent',
              marginBottom: -2,
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Contenido */}
      <div style={{ backgroundColor: '#fff', borderRadius: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
        {tab === 'inventario' && <InventarioEPP items={inventario} />}
        {tab === 'entregas' && <HistorialEntregas entregas={entregas} />}
      </div>

      {/* Modal */}
      {modalAbierto && (
        <ModalEntrega onCerrar={() => setModalAbierto(false)} onGuardado={onGuardado} />
      )}
    </div>
  );
}
