import { useEffect, useState } from 'react';
import axios from 'axios';
import ResumenCumplimiento from './ResumenCumplimiento';
import ItemRIOHS from './ItemRIOHS';

const API = 'http://localhost:4000/api/riohs';

export default function ChecklistRIOHS() {
  const [items, setItems] = useState([]);
  const [cargando, setCargando] = useState(true);

  async function cargar() {
    try {
      const r = await axios.get(`${API}/items`);
      setItems(r.data);
    } catch (e) {
      console.error('Error cargando ítems RIOHS', e);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => { cargar(); }, []);

  async function actualizarItem(id, datos) {
    await axios.put(`${API}/items/${id}`, datos);
    await cargar();
  }

  if (cargando) {
    return (
      <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8', fontSize: 15 }}>
        Cargando checklist...
      </div>
    );
  }

  return (
    <div>
      {/* Card informativa */}
      <div style={{
        backgroundColor: '#eff6ff',
        borderLeft: '4px solid #1e3a8a',
        borderRadius: 10,
        padding: '14px 18px',
        marginBottom: 20,
        fontSize: 13,
        color: '#1e3a8a',
        lineHeight: 1.7,
      }}>
        El RIOHS debe contener como Anexo Documento Va los siguientes ítems obligatorios según <strong>DS N°44</strong> y normativa vigente.
        Marque los que se encuentran actualizados y vigentes.
      </div>

      {/* Resumen de cumplimiento */}
      <ResumenCumplimiento items={items} />

      {/* Lista de ítems */}
      {items.map((item) => (
        <ItemRIOHS
          key={item.id}
          item={item}
          onActualizar={actualizarItem}
          onRecargar={cargar}
        />
      ))}
    </div>
  );
}
