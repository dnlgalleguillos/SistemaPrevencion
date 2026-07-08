// ============================================================
// Formulario modal para agregar/editar un hallazgo dentro de
// la Nueva Inspección (descripción, riesgo, foto, responsables, plazo, normativa)
// ============================================================
import { useEffect, useState } from 'react';
import Modal from '../comunes/Modal';
import CapturaFoto from '../comunes/CapturaFoto';
import { INFO_RIESGO } from '../../utils/riesgo';

const VACIO = {
  descripcion: '',
  nivel_riesgo: '',
  foto: null,
  area_responsable: '',
  responsable_nombre: '',
  plazo_correccion: '',
  normativa: '',
};

export default function FormularioHallazgo({ abierto, onCerrar, onGuardar, nivelesRiesgo, normativas, hallazgoInicial }) {
  const [form, setForm] = useState(VACIO);

  useEffect(() => {
    setForm(hallazgoInicial || VACIO);
  }, [hallazgoInicial, abierto]);

  function actualizar(campo, valor) {
    setForm((anterior) => ({ ...anterior, [campo]: valor }));
  }

  function elegirRiesgo(nivel) {
    const config = nivelesRiesgo.find((n) => n.valor === nivel);
    const hoy = new Date();
    const plazo = new Date(hoy);
    plazo.setDate(hoy.getDate() + (config?.plazoDias ?? 0));
    setForm((anterior) => ({
      ...anterior,
      nivel_riesgo: nivel,
      plazo_correccion: anterior.plazo_correccion || plazo.toISOString().slice(0, 10),
    }));
  }

  function manejarSubmit(evento) {
    evento.preventDefault();
    if (!form.descripcion || !form.nivel_riesgo || !form.area_responsable || !form.responsable_nombre || !form.plazo_correccion) {
      alert('Complete todos los campos obligatorios del hallazgo.');
      return;
    }
    onGuardar(form);
  }

  return (
    <Modal abierto={abierto} titulo="Registrar hallazgo" onCerrar={onCerrar} ancho="max-w-xl">
      <form onSubmit={manejarSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Descripción del hallazgo *</label>
          <textarea
            value={form.descripcion}
            onChange={(e) => actualizar('descripcion', e.target.value)}
            rows={3}
            placeholder="Describa la condición o acto subestándar encontrado..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Clasificación del riesgo *</label>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {nivelesRiesgo.map((nivel) => (
              <button
                key={nivel.valor}
                type="button"
                onClick={() => elegirRiesgo(nivel.valor)}
                className={`rounded-lg border-2 p-2.5 text-left text-xs transition-colors ${
                  form.nivel_riesgo === nivel.valor
                    ? `${INFO_RIESGO[nivel.valor].tarjeta} border-current ${INFO_RIESGO[nivel.valor].texto}`
                    : 'border-gray-200 text-gray-600 dark:border-marca-700 dark:text-gray-300'
                }`}
              >
                <p className="font-bold">{nivel.etiqueta}</p>
                <p className="mt-0.5 text-[11px] leading-snug">{nivel.descripcion}</p>
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Fotografía del hallazgo</label>
          <CapturaFoto archivo={form.foto} onCambiar={(archivo) => actualizar('foto', archivo)} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Área responsable de corregir *</label>
            <input
              type="text"
              value={form.area_responsable}
              onChange={(e) => actualizar('area_responsable', e.target.value)}
              placeholder="Ej: Mantenimiento"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Responsable *</label>
            <input
              type="text"
              value={form.responsable_nombre}
              onChange={(e) => actualizar('responsable_nombre', e.target.value)}
              placeholder="Nombre del responsable"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Plazo de corrección *</label>
            <input
              type="date"
              value={form.plazo_correccion}
              onChange={(e) => actualizar('plazo_correccion', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Normativa infringida (opcional)</label>
            <select
              value={form.normativa}
              onChange={(e) => actualizar('normativa', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
            >
              <option value="">Ninguna</option>
              {normativas.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onCerrar} className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-marca-800">
            Cancelar
          </button>
          <button type="submit" className="rounded-lg bg-marca-600 px-4 py-2 text-sm font-medium text-white hover:bg-marca-700">
            Guardar hallazgo
          </button>
        </div>
      </form>
    </Modal>
  );
}
