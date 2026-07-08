// ============================================================
// Investigación por método de los 5 Porqués (Pestaña 1)
// ============================================================
import { useState } from 'react';

const PREGUNTAS = [
  { campo: 'por_que_1', etiqueta: '¿Por qué ocurrió?' },
  { campo: 'por_que_2', etiqueta: '¿Por qué?' },
  { campo: 'por_que_3', etiqueta: '¿Por qué?' },
  { campo: 'por_que_4', etiqueta: '¿Por qué?' },
  { campo: 'por_que_5', etiqueta: '¿Por qué? (causa raíz)' },
];

export default function CincoPorques({ investigacion, onGuardar, guardando }) {
  const [form, setForm] = useState({
    por_que_1: investigacion?.por_que_1 || '',
    por_que_2: investigacion?.por_que_2 || '',
    por_que_3: investigacion?.por_que_3 || '',
    por_que_4: investigacion?.por_que_4 || '',
    por_que_5: investigacion?.por_que_5 || '',
    causa_raiz: investigacion?.causa_raiz || '',
    plan_accion: investigacion?.plan_accion || '',
  });

  function actualizar(campo, valor) {
    setForm((anterior) => {
      const siguiente = { ...anterior, [campo]: valor };
      // Al completar el 5° porqué, se propone automáticamente como causa raíz
      // (el usuario puede editarla luego sin que se vuelva a sobrescribir)
      if (campo === 'por_que_5' && !anterior.causa_raiz) {
        siguiente.causa_raiz = valor;
      }
      return siguiente;
    });
  }

  function guardar() {
    onGuardar({ metodo: '5_porques', ...form });
  }

  return (
    <div className="space-y-4">
      {PREGUNTAS.map((pregunta, indice) => (
        <div key={pregunta.campo}>
          <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">
            {indice + 1}. {pregunta.etiqueta}
          </label>
          <textarea
            value={form[pregunta.campo]}
            onChange={(e) => actualizar(pregunta.campo, e.target.value)}
            rows={2}
            placeholder="Respuesta..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
          />
        </div>
      ))}

      {form.por_que_5 && (
        <div className="rounded-xl border border-blue-300 bg-blue-50 p-4 dark:border-blue-700 dark:bg-blue-900/20">
          <p className="mb-1 text-sm font-bold text-blue-800 dark:text-blue-300">CAUSA RAÍZ IDENTIFICADA:</p>
          <textarea
            value={form.causa_raiz}
            onChange={(e) => actualizar('causa_raiz', e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-blue-300 bg-white px-3 py-2 text-sm text-blue-900 dark:border-blue-700 dark:bg-marca-900 dark:text-blue-200"
          />
        </div>
      )}

      <div>
        <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Plan de acción correctiva</label>
        <textarea
          value={form.plan_accion}
          onChange={(e) => actualizar('plan_accion', e.target.value)}
          rows={3}
          placeholder="Describa el plan de acción derivado de la causa raíz..."
          className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
        />
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={guardando}
          onClick={guardar}
          className="rounded-lg bg-marca-600 px-4 py-2 text-sm font-medium text-white hover:bg-marca-700 disabled:opacity-50"
        >
          {guardando ? 'Guardando...' : 'Guardar investigación'}
        </button>
      </div>
    </div>
  );
}
