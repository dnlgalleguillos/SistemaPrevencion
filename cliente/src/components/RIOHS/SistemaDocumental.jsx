import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import CarpetaSST from './CarpetaSST';

const API_SST = 'http://localhost:4000/api/sst';

function iconoBadge(disponibles, total) {
  if (total === 0) return '⬜';
  if (disponibles === total) return '✅';
  if (disponibles > 0) return '⚠️';
  return '⬜';
}

function colorBadge(disponibles, total) {
  if (total === 0 || disponibles === 0) return '#94a3b8';
  if (disponibles === total) return '#22c55e';
  return '#f59e0b';
}

export default function SistemaDocumental() {
  const [carpetas, setCarpetas] = useState([]);
  const [documentos, setDocumentos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [carpetaAbierta, setCarpetaAbierta] = useState(null);
  const carpetaRefs = useRef({});

  async function cargar() {
    try {
      const [rc, rd] = await Promise.all([
        axios.get(`${API_SST}/carpetas`),
        axios.get(`${API_SST}/documentos`),
      ]);
      setCarpetas(rc.data);
      setDocumentos(rd.data);
    } catch (e) {
      console.error('Error cargando SST', e);
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => { cargar(); }, []);

  async function actualizarDocumento(id, datos) {
    await axios.put(`${API_SST}/documentos/${id}`, datos);
    await cargar();
  }

  function abrirCarpeta(numero) {
    setCarpetaAbierta(numero);
    setTimeout(() => {
      carpetaRefs.current[numero]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }

  if (cargando) {
    return (
      <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8', fontSize: 15 }}>
        Cargando sistema documental...
      </div>
    );
  }

  return (
    <div>
      {/* Card informativa */}
      <div style={{
        backgroundColor: '#eff6ff', borderLeft: '4px solid #1e3a8a',
        borderRadius: 10, padding: '14px 18px', marginBottom: 20,
        fontSize: 13, color: '#1e3a8a', lineHeight: 1.7,
      }}>
        Documentos independientes del RIOHS organizados en carpetas según el Sistema de Gestión SST.
        Estos documentos complementan el RIOHS y deben mantenerse actualizados y accesibles.
      </div>

      {/* Mini-badges de estado por carpeta */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
        {carpetas.map((c) => {
          const docs = documentos.filter((d) => d.carpeta_id === c.id);
          const disp = docs.filter((d) => d.disponible).length;
          return (
            <button
              key={c.id}
              onClick={() => abrirCarpeta(c.numero)}
              title={`Carpeta ${c.numero}: ${c.nombre}`}
              style={{
                padding: '5px 12px', borderRadius: 99,
                border: `1.5px solid ${c.color}33`,
                backgroundColor: '#ffffff', cursor: 'pointer',
                fontSize: 12, fontWeight: 700,
                color: colorBadge(disp, docs.length),
                display: 'flex', alignItems: 'center', gap: 4,
                transition: 'all 0.12s ease',
              }}
              onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = c.color + '15'; }}
              onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; }}
            >
              C{c.numero} {iconoBadge(disp, docs.length)}
            </button>
          );
        })}
      </div>

      {/* Acordeón de carpetas */}
      {carpetas.map((c) => (
        <div key={c.id} ref={(el) => { carpetaRefs.current[c.numero] = el; }}>
          <CarpetaSST
            carpeta={c}
            documentos={documentos.filter((d) => d.carpeta_id === c.id)}
            abierta={carpetaAbierta === c.numero}
            onActualizar={actualizarDocumento}
            onRecargar={cargar}
          />
        </div>
      ))}
    </div>
  );
}
