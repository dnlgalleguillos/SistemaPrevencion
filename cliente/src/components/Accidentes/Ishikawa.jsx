// ============================================================
// Diagrama de Ishikawa (espina de pescado) editable y exportable a PNG
// 6 ramas (mano de obra, máquina, método, material, medio ambiente,
// medición), cada una con hasta 3 causas
// ============================================================
import { useMemo, useRef, useState } from 'react';

const POSICIONES = [
  { lado: 'arriba', attachX: 190, labelX: 110, labelY: 55 },
  { lado: 'arriba', attachX: 380, labelX: 300, labelY: 55 },
  { lado: 'arriba', attachX: 570, labelX: 490, labelY: 55 },
  { lado: 'abajo', attachX: 285, labelX: 205, labelY: 425 },
  { lado: 'abajo', attachX: 475, labelX: 395, labelY: 425 },
  { lado: 'abajo', attachX: 665, labelX: 585, labelY: 425 },
];

const ATTACH_Y = 240;

function interpolar(p1, p2, t) {
  return { x: p1.x + (p2.x - p1.x) * t, y: p1.y + (p2.y - p1.y) * t };
}

// Envuelve un texto en líneas de hasta `maxCaracteres`, máximo 3 líneas
function envolverTexto(texto, maxCaracteres) {
  const palabras = (texto || 'Accidente / Incidente').split(' ');
  const lineas = [];
  let actual = '';
  palabras.forEach((palabra) => {
    if ((actual + ' ' + palabra).trim().length > maxCaracteres) {
      lineas.push(actual.trim());
      actual = palabra;
    } else {
      actual = `${actual} ${palabra}`.trim();
    }
  });
  if (actual) lineas.push(actual);
  return lineas.slice(0, 3);
}

export default function Ishikawa({ ramas, investigacion, tituloProblema, onGuardar, guardando }) {
  const svgRef = useRef(null);
  const [causas, setCausas] = useState(() => {
    const inicial = {};
    ramas.forEach((rama) => {
      const valores = (investigacion?.[rama.clave] || '').split('\n').filter(Boolean);
      inicial[rama.clave] = [valores[0] || '', valores[1] || '', valores[2] || ''];
    });
    return inicial;
  });

  function actualizarCausa(clave, indice, valor) {
    setCausas((anterior) => {
      const lista = [...anterior[clave]];
      lista[indice] = valor;
      return { ...anterior, [clave]: lista };
    });
  }

  function guardar() {
    const datos = {};
    ramas.forEach((rama) => {
      datos[rama.clave] = causas[rama.clave].filter((c) => c.trim()).join('\n');
    });
    onGuardar({ metodo: 'ishikawa', ...datos });
  }

  async function exportarPNG() {
    const svgEl = svgRef.current;
    const svgData = new XMLSerializer().serializeToString(svgEl);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const imagen = new Image();

    await new Promise((resolve, reject) => {
      imagen.onload = resolve;
      imagen.onerror = reject;
      imagen.src = url;
    });

    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 480;
    const contexto = canvas.getContext('2d');
    contexto.fillStyle = '#ffffff';
    contexto.fillRect(0, 0, canvas.width, canvas.height);
    contexto.drawImage(imagen, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);

    const enlace = document.createElement('a');
    enlace.download = 'diagrama_ishikawa.png';
    enlace.href = canvas.toDataURL('image/png');
    enlace.click();
  }

  const ramasConPosicion = useMemo(
    () => ramas.map((rama, indice) => ({ ...rama, ...POSICIONES[indice] })),
    [ramas]
  );

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ramasConPosicion.map((rama) => (
          <div key={rama.clave} className="rounded-lg border border-gray-200 p-3 dark:border-marca-700">
            <p className="mb-2 flex items-center gap-2 text-sm font-semibold" style={{ color: rama.color }}>
              <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: rama.color }} />
              {rama.etiqueta}
            </p>
            <div className="space-y-1.5">
              {[0, 1, 2].map((indice) => (
                <input
                  key={indice}
                  type="text"
                  value={causas[rama.clave][indice]}
                  onChange={(e) => actualizarCausa(rama.clave, indice, e.target.value)}
                  placeholder={`Causa ${indice + 1}${indice > 0 ? ' (opcional)' : ''}`}
                  className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm dark:border-marca-600 dark:bg-marca-800 dark:text-white"
                />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-200 bg-white p-2 dark:border-marca-700 dark:bg-marca-900">
        <svg ref={svgRef} viewBox="0 0 900 480" className="h-auto w-full min-w-[700px]">
          <rect x="0" y="0" width="900" height="480" fill="#ffffff" />

          {/* Espina central */}
          <line x1="60" y1={ATTACH_Y} x2="760" y2={ATTACH_Y} stroke="#374151" strokeWidth="3" />

          {/* Cabeza del pez: problema/accidente */}
          <polygon points="860,225 885,240 860,255" fill="#173d23" />
          <rect x="745" y="195" width="120" height="90" rx="8" fill="#173d23" />
          <text x="805" y="240" fontSize="10" fill="#ffffff" textAnchor="middle">
            {envolverTexto(tituloProblema, 14).map((linea, indice, lineas) => (
              <tspan key={indice} x="805" dy={indice === 0 ? `${-((lineas.length - 1) * 0.6)}em` : '1.2em'}>
                {linea}
              </tspan>
            ))}
          </text>

          {ramasConPosicion.map((rama) => {
            const attach = { x: rama.attachX, y: ATTACH_Y };
            const fin = { x: rama.labelX, y: rama.labelY };
            const causasRama = causas[rama.clave].filter((c) => c.trim());

            return (
              <g key={rama.clave}>
                <line x1={attach.x} y1={attach.y} x2={fin.x} y2={fin.y} stroke={rama.color} strokeWidth="2" />
                <text
                  x={fin.x}
                  y={rama.lado === 'arriba' ? fin.y - 8 : fin.y + 16}
                  fontSize="13"
                  fontWeight="bold"
                  fill={rama.color}
                  textAnchor="middle"
                >
                  {rama.etiqueta}
                </text>
                {causasRama.map((causa, indice) => {
                  const punto = interpolar(attach, fin, 0.3 + indice * 0.25);
                  return (
                    <text
                      key={indice}
                      x={punto.x}
                      y={rama.lado === 'arriba' ? punto.y - 6 : punto.y + 14}
                      fontSize="9.5"
                      fill="#374151"
                      textAnchor="middle"
                    >
                      {causa.length > 26 ? `${causa.slice(0, 26)}…` : causa}
                    </text>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={exportarPNG}
          className="rounded-lg border border-marca-600 px-4 py-2 text-sm font-medium text-marca-700 hover:bg-marca-50 dark:text-marca-200 dark:hover:bg-marca-800"
        >
          🖼️ Exportar como PNG
        </button>
        <button
          type="button"
          disabled={guardando}
          onClick={guardar}
          className="rounded-lg bg-marca-600 px-4 py-2 text-sm font-medium text-white hover:bg-marca-700 disabled:opacity-50"
        >
          {guardando ? 'Guardando...' : 'Guardar diagrama'}
        </button>
      </div>
    </div>
  );
}
