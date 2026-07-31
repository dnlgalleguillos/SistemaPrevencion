import { useEffect, useState } from 'react';

const PASOS = [
  { icono: '🔍', texto: 'Analizando la tarea y el área de trabajo...' },
  { icono: '⚠️', texto: 'Identificando riesgos asociados a la actividad...' },
  { icono: '📝', texto: 'Redactando los pasos del procedimiento...' },
  { icono: '🦺', texto: 'Definiendo EPP y materiales requeridos...' },
  { icono: '📋', texto: 'Asignando normativa aplicable...' },
];

export default function GenerandoPTS({ datos }) {
  const [pasoActual, setPasoActual] = useState(0);
  const [progreso, setProgreso] = useState(0);

  useEffect(() => {
    const intervalo = setInterval(() => {
      setPasoActual((p) => Math.min(p + 1, PASOS.length - 1));
    }, 1800);
    return () => clearInterval(intervalo);
  }, []);

  useEffect(() => {
    const objetivo = Math.round(((pasoActual + 1) / PASOS.length) * 90);
    const timer = setInterval(() => {
      setProgreso((p) => {
        if (p >= objetivo) { clearInterval(timer); return p; }
        return p + 1;
      });
    }, 30);
    return () => clearInterval(timer);
  }, [pasoActual]);

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      padding: '40px 20px', maxWidth: 520, margin: '0 auto',
    }}>
      <div style={{
        width: 80, height: 80, borderRadius: '50%',
        background: 'linear-gradient(135deg, #1e3a8a, #7c3aed)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 36, marginBottom: 24,
        boxShadow: '0 0 0 12px rgba(59, 130, 246, 0.12), 0 0 0 24px rgba(59, 130, 246, 0.06)',
        animation: 'pulseIAPTS 2s ease-in-out infinite',
      }}>
        🤖
      </div>

      <style>{`
        @keyframes pulseIAPTS {
          0%, 100% { transform: scale(1); box-shadow: 0 0 0 12px rgba(59,130,246,0.12), 0 0 0 24px rgba(59,130,246,0.06); }
          50% { transform: scale(1.04); box-shadow: 0 0 0 16px rgba(59,130,246,0.18), 0 0 0 32px rgba(59,130,246,0.08); }
        }
      `}</style>

      <h2 style={{ fontSize: 20, fontWeight: 800, color: '#1e293b', marginBottom: 6, textAlign: 'center' }}>
        Generando Procedimiento de Trabajo Seguro
      </h2>
      <p style={{ fontSize: 14, color: '#64748b', marginBottom: 6, textAlign: 'center' }}>
        <strong>{datos?.area}</strong> · <strong>{datos?.tarea}</strong>
      </p>
      <p style={{ fontSize: 12, color: '#94a3b8', marginBottom: 28, textAlign: 'center' }}>
        Claude Sonnet redacta el PTS paso a paso con controles DS N°44
      </p>

      <div style={{
        width: '100%', height: 8, backgroundColor: '#e2e8f0',
        borderRadius: 99, marginBottom: 28, overflow: 'hidden',
      }}>
        <div style={{
          height: '100%', borderRadius: 99,
          background: 'linear-gradient(90deg, #1e3a8a, #7c3aed)',
          width: `${progreso}%`,
          transition: 'width 0.4s ease',
        }} />
      </div>

      <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {PASOS.map((paso, i) => {
          const completado = i < pasoActual;
          const actual = i === pasoActual;
          return (
            <div
              key={i}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 14px', borderRadius: 10,
                backgroundColor: completado ? '#f0fdf4' : actual ? '#eff6ff' : '#f8fafc',
                border: `1px solid ${completado ? '#86efac' : actual ? '#93c5fd' : '#e2e8f0'}`,
                transition: 'all 0.3s ease',
                opacity: i > pasoActual ? 0.45 : 1,
              }}
            >
              <span style={{ fontSize: 18, flexShrink: 0 }}>{completado ? '✅' : paso.icono}</span>
              <span style={{
                fontSize: 13, color: completado ? '#15803d' : actual ? '#1d4ed8' : '#64748b',
                fontWeight: completado || actual ? 600 : 400,
              }}>
                {paso.texto}
              </span>
              {actual && (
                <span style={{
                  marginLeft: 'auto', fontSize: 11, color: '#3b82f6', fontWeight: 700,
                  animation: 'fadeInOutPTS 1s ease-in-out infinite',
                }}>
                  •••
                </span>
              )}
            </div>
          );
        })}
      </div>

      <style>{`
        @keyframes fadeInOutPTS {
          0%, 100% { opacity: 0.3; } 50% { opacity: 1; }
        }
      `}</style>

      <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 24, textAlign: 'center' }}>
        Esto puede tomar 10-20 segundos...
      </p>
    </div>
  );
}
