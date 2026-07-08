// ============================================================
// Hallazgos activos por sector — barras horizontales con ícono
// Reemplaza al donut de la Pantalla 1 (Dashboard de Inspecciones)
// ============================================================
import { useEffect, useMemo, useRef, useState } from 'react';
import api from '../../utils/api';

const ICONOS_SECTOR = {
  'Bodega y andén de carga': '📦',
  'Sala de venta': '🏪',
  'Cajas y atención al cliente': '🛒',
  'Sala de máquinas y tableros eléctricos': '⚡',
  'Baños y camarines': '🚿',
  'Zona de residuos y compactadora': '♻️',
  'Escaleras mecánicas': '🔄',
  'Estacionamiento y accesos': '🚗',
};
const ICONO_RESERVA = '📍';

// Escala de azules por rango (posición en el ranking de mayor a menor)
const ESCALA_AZUL = ['#1e3a8a', '#3b82f6', '#60a5fa', '#93c5fd', '#bfdbfe', '#dbeafe'];

function colorPorRango(indice) {
  return ESCALA_AZUL[Math.min(indice, ESCALA_AZUL.length - 2)];
}

function gradientePorRango(indice) {
  const i = Math.min(indice, ESCALA_AZUL.length - 2);
  return `linear-gradient(90deg, ${ESCALA_AZUL[i]}, ${ESCALA_AZUL[i + 1]})`;
}

function hexARgba(hex, alpha) {
  const valor = hex.replace('#', '');
  const r = parseInt(valor.substring(0, 2), 16);
  const g = parseInt(valor.substring(2, 4), 16);
  const b = parseInt(valor.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function truncar(texto, limite) {
  return texto.length > limite ? texto.slice(0, limite) : texto;
}

export default function HallazgosPorSector() {
  const [hallazgos, setHallazgos] = useState(null);
  const [sectorAbierto, setSectorAbierto] = useState(null);
  const [listo, setListo] = useState(false);
  const yaAnimado = useRef(false);

  useEffect(() => {
    api.get('/hallazgos', { params: { estado: 'abierto' } }).then(({ data }) => setHallazgos(data));
  }, []);

  const datosSectores = useMemo(() => {
    if (!hallazgos) return [];
    const mapa = hallazgos.reduce((acc, h) => {
      if (!acc[h.sector]) {
        acc[h.sector] = { nombre: h.sector, critico: 0, importante: 0, menor: 0, total: 0 };
      }
      acc[h.sector][h.nivel_riesgo] += 1;
      acc[h.sector].total += 1;
      return acc;
    }, {});

    return Object.values(mapa).sort((a, b) => b.total - a.total || a.nombre.localeCompare(b.nombre, 'es'));
  }, [hallazgos]);

  const maxTotal = Math.max(1, ...datosSectores.map((s) => s.total));

  useEffect(() => {
    if (datosSectores.length > 0 && !yaAnimado.current) {
      yaAnimado.current = true;
      requestAnimationFrame(() => setListo(true));
    }
  }, [datosSectores.length]);

  function alternarSector(nombre) {
    setSectorAbierto((actual) => (actual === nombre ? null : nombre));
  }

  return (
    <div className="flex h-full flex-col overflow-y-auto rounded-2xl bg-white p-6 shadow-[0_2px_12px_rgba(0,0,0,0.06)] dark:bg-marca-800/40">
      <h3 className="text-[18px] font-bold text-slate-900 dark:text-gray-100">Hallazgos activos por sector</h3>

      {hallazgos === null ? (
        <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">Cargando...</p>
      ) : datosSectores.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-green-200 bg-green-50 px-8 py-8 text-center">
          <p className="text-[64px] leading-none">✅</p>
          <p className="mt-2 text-sm font-bold text-green-500">Sin hallazgos activos</p>
          <p className="mt-1 text-[13px] text-slate-500">Todos los sectores están en orden</p>
        </div>
      ) : (
        <>
          {/* Leyenda */}
          <div className="mt-2 flex flex-wrap gap-5">
            {datosSectores.map((s, indice) => (
              <div key={s.nombre} className="flex items-center gap-2">
                <span className="h-[10px] w-[10px] shrink-0 rounded-full" style={{ backgroundColor: colorPorRango(indice) }} />
                <span className="text-sm text-slate-700 dark:text-gray-300">{s.nombre}</span>
              </div>
            ))}
          </div>

          {/* Bloques de barras por sector */}
          <div className="mt-4">
            {datosSectores.map((s, indice) => {
              const ancho = `${(s.total / maxTotal) * 100}%`;
              const color = colorPorRango(indice);
              return (
                <div
                  key={s.nombre}
                  className={`py-3 ${indice > 0 ? 'border-t border-slate-100 dark:border-marca-800' : ''}`}
                  style={{
                    opacity: listo ? 1 : 0,
                    transform: listo ? 'translateY(0)' : 'translateY(8px)',
                    transition: 'opacity 0.3s ease-out, transform 0.3s ease-out',
                    transitionDelay: `${indice * 100}ms`,
                  }}
                >
                  <p className="mb-2.5 text-[15px] font-semibold text-slate-800 dark:text-gray-200">{s.nombre}</p>
                  <div className="flex items-center">
                    <div className="h-[18px] flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-marca-800 max-[639px]:h-[14px]">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: listo ? ancho : '0%',
                          background: gradientePorRango(indice),
                          transition: 'width 1s ease-out',
                          transitionDelay: `${indice * 100}ms`,
                        }}
                      />
                    </div>
                    <span
                      className="ml-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white max-[639px]:ml-2 max-[639px]:h-7 max-[639px]:w-7 max-[639px]:text-xs"
                      style={{
                        backgroundColor: color,
                        transform: listo ? 'scale(1)' : 'scale(0)',
                        transition: 'transform 0.25s ease-out',
                        transitionDelay: `${indice * 100 + 700}ms`,
                      }}
                    >
                      {s.total}
                    </span>
                    <span className="ml-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border-[1.5px] border-slate-200 bg-slate-50 text-[24px] dark:border-marca-700 dark:bg-marca-900 max-[639px]:h-9 max-[639px]:w-9">
                      {ICONOS_SECTOR[s.nombre] || ICONO_RESERVA}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <hr className="my-4 border-slate-200 dark:border-marca-800" />

          {/* Lista detalle (acordeón) */}
          <div>
            {datosSectores.map((s, indice) => {
              const abierto = sectorAbierto === s.nombre;
              const color = colorPorRango(indice);
              return (
                <div key={s.nombre} className="mb-2">
                  <div className="flex items-center gap-3 rounded-[10px] bg-slate-50 px-4 py-3 dark:bg-marca-900/40">
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[18px]"
                      style={{ backgroundColor: hexARgba(color, 0.15) }}
                    >
                      {ICONOS_SECTOR[s.nombre] || ICONO_RESERVA}
                    </span>
                    <span className="flex-1 truncate text-sm font-semibold text-slate-800 dark:text-gray-200">{s.nombre}</span>
                    <button
                      type="button"
                      onClick={() => alternarSector(s.nombre)}
                      className="flex shrink-0 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-[13px] text-slate-500 hover:border-marca-500 hover:text-marca-500 dark:border-marca-700 dark:bg-marca-800 dark:text-gray-300"
                    >
                      <span className="hidden sm:inline">Detalles de {truncar(s.nombre, 20)}...</span>
                      <span className="text-slate-400">{abierto ? '∨' : '>'}</span>
                    </button>
                  </div>

                  {abierto && (
                    <div className="animate-slideDown rounded-b-[10px] border border-slate-200 bg-white px-4 py-3 dark:border-marca-700 dark:bg-marca-800">
                      <FilaPanel icono="🔴" etiqueta="Crítico:" valor={s.critico} colorActivo="#ef4444" />
                      <FilaPanel icono="🟡" etiqueta="Importante:" valor={s.importante} colorActivo="#f59e0b" />
                      <FilaPanel icono="🟢" etiqueta="Menor:" valor={s.menor} colorActivo="#22c55e" ultima />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function FilaPanel({ icono, etiqueta, valor, colorActivo, ultima }) {
  const color = valor > 0 ? colorActivo : '#94a3b8';
  return (
    <div className={`flex items-center justify-between py-1.5 ${ultima ? '' : 'border-b border-slate-100 dark:border-marca-800'}`}>
      <span className="text-[13px]" style={{ color }}>
        {icono} {etiqueta}
      </span>
      <span className="text-[13px] font-bold" style={{ color }}>
        {valor}
      </span>
    </div>
  );
}
