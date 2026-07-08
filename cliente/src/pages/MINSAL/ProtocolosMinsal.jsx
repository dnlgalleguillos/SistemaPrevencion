import { useEffect, useState } from 'react';
import axios from 'axios';
import CardProtocolo from '../../components/MINSAL/CardProtocolo';
import CalendarioVigilancia from '../../components/MINSAL/CalendarioVigilancia';
import ModalEvaluaciones from '../../components/MINSAL/ModalEvaluaciones';

const API = 'http://localhost:4000/api/minsal';

const CONFIG_PROTOCOLOS = {
  TMERT: {
    iconoEmoji: '💪', iconoBg: '#eff6ff', bordeColor: '#3b82f6',
  },
  CEAL: {
    iconoEmoji: '🧠', iconoBg: '#f5f3ff', bordeColor: '#8b5cf6',
  },
  PREXOR: {
    iconoEmoji: '👂', iconoBg: '#fff7ed', bordeColor: '#f97316',
  },
  MMC: {
    iconoEmoji: '🏋️', iconoBg: '#fef2f2', bordeColor: '#ef4444',
    bannerExtra: (
      <div style={{
        backgroundColor: '#fef2f2', borderRadius: 8, padding: '10px 14px',
        marginBottom: 12, fontSize: 12, lineHeight: 1.7,
      }}>
        <div>⚖️ <strong>Límite hombres:</strong> 25 kg</div>
        <div>⚖️ <strong>Límite mujeres:</strong> 20 kg</div>
        <div>🚫 <strong>Embarazadas:</strong> prohibido</div>
      </div>
    ),
  },
  UV: {
    iconoEmoji: '☀️', iconoBg: '#fefce8', bordeColor: '#eab308',
    bannerExtra: (
      <div style={{
        backgroundColor: '#fef3c7', border: '1px solid #fbbf24',
        borderRadius: 8, padding: '10px 14px', marginBottom: 12, fontSize: 12,
      }}>
        📍 <strong>ALERTA CALAMA:</strong> Índice UV extremo. Máxima protección obligatoria todo el año.
      </div>
    ),
  },
  PLANESI: {
    iconoEmoji: '🏗️', iconoBg: '#f8fafc', bordeColor: '#94a3b8',
  },
};

export default function ProtocolosMinsal() {
  const [protocolos, setProtocolos] = useState([]);
  const [protocoloModal, setProtocoloModal] = useState(null);

  useEffect(() => {
    axios.get(`${API}/protocolos`).then((r) => setProtocolos(r.data));
  }, []);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 28, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1e3a8a', margin: 0 }}>
            Protocolos MINSAL
          </h1>
          <p style={{ fontSize: 14, color: '#6b7280', margin: '4px 0 0' }}>
            Vigilancia de Salud Ocupacional
          </p>
        </div>
        <span style={{
          backgroundColor: '#eff6ff', color: '#1d4ed8',
          border: '1px solid #bfdbfe', borderRadius: 20,
          padding: '6px 16px', fontSize: 13, fontWeight: 600,
        }}>
          Normativa vigente 2026
        </span>
      </div>

      {/* Grid de cards */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
        gap: 20,
        marginBottom: 36,
      }}>
        {protocolos.map((p) => {
          const cfg = CONFIG_PROTOCOLOS[p.codigo] || { iconoEmoji: '📋', iconoBg: '#f1f5f9', bordeColor: '#94a3b8' };
          return (
            <CardProtocolo
              key={p.id}
              protocolo={p}
              iconoEmoji={cfg.iconoEmoji}
              iconoBg={cfg.iconoBg}
              bordeColor={cfg.bordeColor}
              bannerExtra={cfg.bannerExtra}
              onVerEvaluaciones={() => setProtocoloModal(p)}
            />
          );
        })}
      </div>

      {/* Modal evaluaciones */}
      {protocoloModal && (
        <ModalEvaluaciones
          protocolo={protocoloModal}
          onCerrar={() => setProtocoloModal(null)}
        />
      )}

      {/* Calendario de vigilancia */}
      <div style={{ backgroundColor: '#fff', borderRadius: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
        <div style={{ padding: '18px 22px', borderBottom: '1px solid #e5e7eb' }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: '#1e3a8a', margin: 0 }}>
            Calendario anual de vigilancia
          </h2>
          <p style={{ fontSize: 13, color: '#6b7280', margin: '4px 0 0' }}>
            Programación y seguimiento de protocolos por mes
          </p>
        </div>
        <div style={{ padding: '0 4px' }}>
          <CalendarioVigilancia />
        </div>
      </div>
    </div>
  );
}
