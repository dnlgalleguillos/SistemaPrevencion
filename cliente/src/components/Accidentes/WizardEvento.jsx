// ============================================================
// Wizard de 3 pasos para registrar un Accidente/Incidente (Pantalla B)
// Paso 1: datos del evento · Paso 2: datos del trabajador · Paso 3: fotos y cierre
// ============================================================
import { useState } from 'react';
import Tarjeta from '../comunes/Tarjeta';
import CapturaFoto from '../comunes/CapturaFoto';
import { INFO_TIPO_EVENTO } from '../../utils/accidentes';
import { formatearRut } from '../../utils/rut';
import { obtenerFechaHoraActual } from '../../utils/fechas';

const PASOS = [
  { numero: 1, etiqueta: 'Datos del evento' },
  { numero: 2, etiqueta: 'Datos del trabajador' },
  { numero: 3, etiqueta: 'Fotos y cierre' },
];

function valorInicial() {
  const { fecha, hora } = obtenerFechaHoraActual();
  return {
    tipo_evento: '',
    fecha,
    hora,
    sector_ocurrencia: '',
    descripcion_hecho: '',
    testigos: '',
    atencion_medica: '',
    trabajador_nombre: '',
    trabajador_rut: '',
    trabajador_cargo: '',
    es_contratista: false,
    empresa_contratista: '',
    dias_perdidos: 0,
    derivacion_mutualidad: false,
    mutualidad_nombre: '',
    fotos: [null, null, null, null],
    observaciones_adicionales: '',
  };
}

export default function WizardEvento({ tiposEvento, sectores, onGuardar, guardando }) {
  const [paso, setPaso] = useState(1);
  const [form, setForm] = useState(valorInicial);

  function actualizar(campo, valor) {
    setForm((anterior) => ({ ...anterior, [campo]: valor }));
  }

  function actualizarFoto(indice, archivo) {
    setForm((anterior) => {
      const fotos = [...anterior.fotos];
      fotos[indice] = archivo;
      return { ...anterior, fotos };
    });
  }

  function validarPaso1() {
    if (!form.tipo_evento) return 'Seleccione el tipo de evento.';
    if (!form.fecha || !form.hora) return 'Indique la fecha y hora del evento.';
    if (!form.sector_ocurrencia) return 'Seleccione el sector donde ocurrió.';
    if (!form.descripcion_hecho.trim()) return 'Describa el hecho ocurrido.';
    return null;
  }

  function validarPaso2() {
    if (!form.trabajador_nombre.trim()) return 'Indique el nombre del trabajador.';
    if (!form.trabajador_rut.trim()) return 'Indique el RUT del trabajador.';
    if (!form.trabajador_cargo.trim()) return 'Indique el cargo del trabajador.';
    if (form.es_contratista && !form.empresa_contratista.trim()) return 'Indique la empresa contratista.';
    if (form.derivacion_mutualidad && !form.mutualidad_nombre.trim()) return 'Indique el nombre de la mutualidad.';
    return null;
  }

  function siguiente() {
    const error = paso === 1 ? validarPaso1() : validarPaso2();
    if (error) {
      alert(error);
      return;
    }
    setPaso((p) => Math.min(p + 1, 3));
  }

  function anterior() {
    setPaso((p) => Math.max(p - 1, 1));
  }

  function manejarGuardar(continuarInvestigacion) {
    const error = validarPaso1() || validarPaso2();
    if (error) {
      alert(error);
      return;
    }
    onGuardar(form, continuarInvestigacion);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-center gap-2">
        {PASOS.map((p, indice) => (
          <div key={p.numero} className="flex items-center gap-2">
            <div
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                paso === p.numero
                  ? 'bg-marca-600 text-white'
                  : paso > p.numero
                  ? 'bg-marca-200 text-marca-700 dark:bg-marca-700 dark:text-marca-100'
                  : 'bg-gray-200 text-gray-500 dark:bg-marca-800 dark:text-gray-400'
              }`}
            >
              {p.numero}
            </div>
            <span className="hidden text-xs font-medium text-gray-600 dark:text-gray-300 sm:inline">{p.etiqueta}</span>
            {indice < PASOS.length - 1 && <div className="h-px w-6 bg-gray-300 dark:bg-marca-700 sm:w-10" />}
          </div>
        ))}
      </div>

      {paso === 1 && (
        <Tarjeta titulo="Paso 1 · Datos del evento">
          <div className="space-y-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Tipo de evento *</label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {tiposEvento.map((tipo) => (
                  <button
                    key={tipo.valor}
                    type="button"
                    onClick={() => actualizar('tipo_evento', tipo.valor)}
                    className={`rounded-lg border-2 p-2.5 text-left text-sm transition-colors ${
                      form.tipo_evento === tipo.valor
                        ? INFO_TIPO_EVENTO[tipo.valor].boton
                        : 'border-gray-200 text-gray-600 dark:border-marca-700 dark:text-gray-300'
                    }`}
                  >
                    <span className="mr-1">{tipo.icono}</span>
                    {tipo.etiqueta}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Fecha</label>
                <input
                  type="date"
                  value={form.fecha}
                  onChange={(e) => actualizar('fecha', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Hora</label>
                <input
                  type="time"
                  value={form.hora}
                  onChange={(e) => actualizar('hora', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Sector donde ocurrió *</label>
              <select
                value={form.sector_ocurrencia}
                onChange={(e) => actualizar('sector_ocurrencia', e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
              >
                <option value="">Seleccione un sector...</option>
                {sectores.map((sector) => (
                  <option key={sector} value={sector}>{sector}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Descripción detallada del hecho *</label>
              <textarea
                value={form.descripcion_hecho}
                onChange={(e) => actualizar('descripcion_hecho', e.target.value)}
                rows={4}
                placeholder="Describa cómo ocurrió el evento..."
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Testigos</label>
              <input
                type="text"
                value={form.testigos}
                onChange={(e) => actualizar('testigos', e.target.value)}
                placeholder="Nombre de testigos presentes (opcional)"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Atención médica recibida</label>
              <textarea
                value={form.atencion_medica}
                onChange={(e) => actualizar('atencion_medica', e.target.value)}
                rows={2}
                placeholder="Describa la atención médica recibida (opcional)"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
              />
            </div>
          </div>
        </Tarjeta>
      )}

      {paso === 2 && (
        <Tarjeta titulo="Paso 2 · Datos del trabajador">
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Nombre completo *</label>
                <input
                  type="text"
                  value={form.trabajador_nombre}
                  onChange={(e) => actualizar('trabajador_nombre', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">RUT *</label>
                <input
                  type="text"
                  value={form.trabajador_rut}
                  onChange={(e) => actualizar('trabajador_rut', formatearRut(e.target.value))}
                  placeholder="X.XXX.XXX-X"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Cargo *</label>
                <input
                  type="text"
                  value={form.trabajador_cargo}
                  onChange={(e) => actualizar('trabajador_cargo', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Días perdidos</label>
                <input
                  type="number"
                  min={0}
                  value={form.dias_perdidos}
                  onChange={(e) => actualizar('dias_perdidos', Number(e.target.value))}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
              <input
                type="checkbox"
                checked={form.es_contratista}
                onChange={(e) => actualizar('es_contratista', e.target.checked)}
                className="h-4 w-4 rounded accent-marca-600"
              />
              ¿Es trabajador contratista?
            </label>
            {form.es_contratista && (
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Empresa contratista *</label>
                <input
                  type="text"
                  value={form.empresa_contratista}
                  onChange={(e) => actualizar('empresa_contratista', e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
                />
              </div>
            )}

            <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
              <input
                type="checkbox"
                checked={form.derivacion_mutualidad}
                onChange={(e) => actualizar('derivacion_mutualidad', e.target.checked)}
                className="h-4 w-4 rounded accent-marca-600"
              />
              Derivación a mutualidad
            </label>
            {form.derivacion_mutualidad && (
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Nombre de la mutualidad *</label>
                <input
                  type="text"
                  value={form.mutualidad_nombre}
                  onChange={(e) => actualizar('mutualidad_nombre', e.target.value)}
                  placeholder="Ej: ACHS, Mutual de Seguridad, IST"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
                />
              </div>
            )}
          </div>
        </Tarjeta>
      )}

      {paso === 3 && (
        <Tarjeta titulo="Paso 3 · Fotografías y cierre">
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm font-medium text-gray-600 dark:text-gray-300">Fotografías del lugar (hasta 4)</label>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {form.fotos.map((foto, indice) => (
                  <CapturaFoto
                    key={indice}
                    etiqueta={`Foto ${indice + 1}`}
                    archivo={foto}
                    onCambiar={(archivo) => actualizarFoto(indice, archivo)}
                  />
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Observaciones adicionales</label>
              <textarea
                value={form.observaciones_adicionales}
                onChange={(e) => actualizar('observaciones_adicionales', e.target.value)}
                rows={3}
                placeholder="Comentarios adicionales (opcional)"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
              />
            </div>

            <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                disabled={guardando}
                onClick={() => manejarGuardar(false)}
                className="rounded-lg border border-marca-600 px-4 py-2.5 text-sm font-semibold text-marca-700 hover:bg-marca-50 disabled:opacity-50 dark:text-marca-200 dark:hover:bg-marca-800"
              >
                Guardar sin investigar (por ahora)
              </button>
              <button
                type="button"
                disabled={guardando}
                onClick={() => manejarGuardar(true)}
                className="rounded-lg bg-marca-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-marca-700 disabled:opacity-50"
              >
                {guardando ? 'Guardando...' : 'Guardar y continuar a investigación'}
              </button>
            </div>
          </div>
        </Tarjeta>
      )}

      {paso < 3 && (
        <div className="flex justify-between">
          <button
            type="button"
            onClick={anterior}
            disabled={paso === 1}
            className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 disabled:opacity-0 dark:text-gray-300 dark:hover:bg-marca-800"
          >
            ← Atrás
          </button>
          <button
            type="button"
            onClick={siguiente}
            className="rounded-lg bg-marca-600 px-5 py-2 text-sm font-semibold text-white hover:bg-marca-700"
          >
            Siguiente →
          </button>
        </div>
      )}
      {paso === 3 && (
        <div className="flex justify-start">
          <button
            type="button"
            onClick={anterior}
            className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-marca-800"
          >
            ← Atrás
          </button>
        </div>
      )}
    </div>
  );
}
