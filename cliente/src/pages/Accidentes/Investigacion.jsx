// ============================================================
// PANTALLA C — Investigación del accidente (5 Porqués / Ishikawa)
// + Sección de Acciones Correctivas con semáforo de vencimiento
// ============================================================
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { useConstantes } from '../../hooks/useConstantes';
import { formatFecha } from '../../utils/fechas';
import { calcularSemaforoAccion, INFO_TIPO_EVENTO, INFO_ESTADO_ACCION } from '../../utils/accidentes';
import { CLASES_SEMAFORO, PUNTO_SEMAFORO } from '../../utils/semaforo';
import Spinner from '../../components/comunes/Spinner';
import Tarjeta from '../../components/comunes/Tarjeta';
import Modal from '../../components/comunes/Modal';
import CincoPorques from '../../components/Accidentes/CincoPorques';
import Ishikawa from '../../components/Accidentes/Ishikawa';

const VACIO_ACCION = { descripcion: '', responsable: '', plazo: '' };

export default function Investigacion() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { RAMAS_ISHIKAWA, cargando: cargandoConstantes } = useConstantes();

  const [accidente, setAccidente] = useState(null);
  const [pestana, setPestana] = useState('5_porques');
  const [guardandoInvestigacion, setGuardandoInvestigacion] = useState(false);
  const [nuevaAccion, setNuevaAccion] = useState(VACIO_ACCION);
  const [accionACerrar, setAccionACerrar] = useState(null);

  function cargar() {
    api.get(`/accidentes/${id}`).then(({ data }) => {
      setAccidente(data);
      if (data.investigacion?.metodo) setPestana(data.investigacion.metodo);
    });
  }

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  async function guardarInvestigacion(datos) {
    setGuardandoInvestigacion(true);
    try {
      await api.put(`/accidentes/${id}/investigacion`, datos);
      cargar();
    } catch (error) {
      alert(`No se pudo guardar la investigación: ${error.response?.data?.error || error.message}`);
    } finally {
      setGuardandoInvestigacion(false);
    }
  }

  async function agregarAccion(evento) {
    evento.preventDefault();
    if (!nuevaAccion.descripcion || !nuevaAccion.responsable || !nuevaAccion.plazo) {
      alert('Complete descripción, responsable y plazo de la acción correctiva.');
      return;
    }
    try {
      await api.post(`/accidentes/${id}/acciones`, nuevaAccion);
      setNuevaAccion(VACIO_ACCION);
      cargar();
    } catch (error) {
      alert(`No se pudo agregar la acción: ${error.response?.data?.error || error.message}`);
    }
  }

  async function cambiarEstadoAccion(accion, estado) {
    if (estado === 'cerrada') {
      setAccionACerrar(accion);
      return;
    }
    await api.put(`/accidentes/acciones/${accion.id}`, { estado });
    cargar();
  }

  if (!accidente || cargandoConstantes) return <Spinner texto="Cargando investigación..." />;

  const tipoInfo = INFO_TIPO_EVENTO[accidente.tipo_evento];

  return (
    <div className="space-y-4 pb-8">
      <button onClick={() => navigate(-1)} className="text-sm text-marca-600 hover:underline dark:text-marca-300">
        ← Volver
      </button>

      <Tarjeta>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${tipoInfo.badge}`}>
                {tipoInfo.icono} {tipoInfo.etiqueta}
              </span>
            </div>
            <h1 className="mt-1 text-lg font-bold text-gray-800 dark:text-gray-100">
              {accidente.trabajador_nombre} · {accidente.sector_ocurrencia}
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {formatFecha(accidente.fecha)} {accidente.hora} · {accidente.trabajador_cargo}
            </p>
          </div>
        </div>
        <p className="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-600 dark:bg-marca-800/50 dark:text-gray-300">
          {accidente.descripcion_hecho}
        </p>
      </Tarjeta>

      <Tarjeta titulo="Investigación de causas">
        <div className="mb-4 flex gap-2">
          {[
            { valor: '5_porques', etiqueta: '5 Porqués' },
            { valor: 'ishikawa', etiqueta: 'Diagrama Ishikawa' },
          ].map((tab) => (
            <button
              key={tab.valor}
              type="button"
              onClick={() => setPestana(tab.valor)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                pestana === tab.valor
                  ? 'border-marca-600 bg-marca-600 text-white'
                  : 'border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-marca-600 dark:text-gray-300 dark:hover:bg-marca-800'
              }`}
            >
              {tab.etiqueta}
            </button>
          ))}
        </div>

        {pestana === '5_porques' ? (
          <CincoPorques investigacion={accidente.investigacion} onGuardar={guardarInvestigacion} guardando={guardandoInvestigacion} />
        ) : (
          <Ishikawa
            ramas={RAMAS_ISHIKAWA}
            investigacion={accidente.investigacion}
            tituloProblema={`${tipoInfo.etiqueta}: ${accidente.descripcion_hecho}`}
            onGuardar={guardarInvestigacion}
            guardando={guardandoInvestigacion}
          />
        )}
      </Tarjeta>

      <Tarjeta titulo="Acciones correctivas">
        <form onSubmit={agregarAccion} className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-4">
          <input
            type="text"
            value={nuevaAccion.descripcion}
            onChange={(e) => setNuevaAccion((a) => ({ ...a, descripcion: e.target.value }))}
            placeholder="Descripción de la acción"
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-marca-600 dark:bg-marca-800 dark:text-white sm:col-span-2"
          />
          <input
            type="text"
            value={nuevaAccion.responsable}
            onChange={(e) => setNuevaAccion((a) => ({ ...a, responsable: e.target.value }))}
            placeholder="Responsable"
            className="rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-marca-600 dark:bg-marca-800 dark:text-white"
          />
          <div className="flex gap-2">
            <input
              type="date"
              value={nuevaAccion.plazo}
              onChange={(e) => setNuevaAccion((a) => ({ ...a, plazo: e.target.value }))}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm dark:border-marca-600 dark:bg-marca-800 dark:text-white"
            />
            <button type="submit" className="shrink-0 rounded-lg bg-marca-600 px-3 py-2 text-sm font-medium text-white hover:bg-marca-700">
              + Agregar
            </button>
          </div>
        </form>

        {accidente.accionesCorrectivas.length === 0 ? (
          <p className="py-4 text-center text-sm text-gray-500 dark:text-gray-400">Aún no hay acciones correctivas registradas.</p>
        ) : (
          <div className="space-y-2">
            {accidente.accionesCorrectivas.map((accion) => {
              const semaforo = calcularSemaforoAccion(accion.plazo, accion.estado);
              return (
                <div key={accion.id} className="flex flex-col gap-2 rounded-lg border border-gray-200 p-3 sm:flex-row sm:items-center sm:justify-between dark:border-marca-700">
                  <div className="min-w-0">
                    <p className="text-sm text-gray-700 dark:text-gray-200">{accion.descripcion}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Responsable: {accion.responsable}</p>
                    <span className={`mt-1 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium ${CLASES_SEMAFORO[semaforo.color]}`}>
                      <span className={`h-2 w-2 rounded-full ${PUNTO_SEMAFORO[semaforo.color]}`} />
                      Plazo {formatFecha(accion.plazo)} · {semaforo.etiqueta}
                    </span>
                    {accion.estado === 'cerrada' && accion.evidencia_cierre && (
                      <p className="mt-1 text-xs text-green-700 dark:text-green-300">Evidencia: {accion.evidencia_cierre}</p>
                    )}
                  </div>
                  <select
                    value={accion.estado}
                    onChange={(e) => cambiarEstadoAccion(accion, e.target.value)}
                    className={`shrink-0 rounded-lg border px-2 py-1.5 text-xs font-medium dark:border-marca-600 dark:bg-marca-800 dark:text-white ${INFO_ESTADO_ACCION[accion.estado]?.clase}`}
                  >
                    <option value="abierta">Abierta</option>
                    <option value="en_proceso">En proceso</option>
                    <option value="cerrada">Cerrada</option>
                  </select>
                </div>
              );
            })}
          </div>
        )}
      </Tarjeta>

      <ModalCerrarAccion accion={accionACerrar} onCerrar={() => setAccionACerrar(null)} onConfirmado={() => { setAccionACerrar(null); cargar(); }} />
    </div>
  );
}

function ModalCerrarAccion({ accion, onCerrar, onConfirmado }) {
  const [evidencia, setEvidencia] = useState('');
  const [fechaCierre, setFechaCierre] = useState(() => new Date().toISOString().slice(0, 10));
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    if (accion) {
      setEvidencia('');
      setFechaCierre(new Date().toISOString().slice(0, 10));
    }
  }, [accion]);

  async function confirmar(evento) {
    evento.preventDefault();
    if (!evidencia.trim()) {
      alert('Describa la evidencia de cierre.');
      return;
    }
    setGuardando(true);
    try {
      await api.put(`/accidentes/acciones/${accion.id}`, { estado: 'cerrada', evidencia_cierre: evidencia, fecha_cierre: fechaCierre });
      onConfirmado();
    } finally {
      setGuardando(false);
    }
  }

  return (
    <Modal abierto={Boolean(accion)} titulo="Cerrar acción correctiva" onCerrar={onCerrar}>
      {accion && (
        <form onSubmit={confirmar} className="space-y-4">
          <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600 dark:bg-marca-800/50 dark:text-gray-300">{accion.descripcion}</p>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Evidencia de cierre *</label>
            <textarea
              value={evidencia}
              onChange={(e) => setEvidencia(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Fecha real de cierre *</label>
            <input
              type="date"
              value={fechaCierre}
              onChange={(e) => setFechaCierre(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onCerrar} className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-marca-800">
              Cancelar
            </button>
            <button type="submit" disabled={guardando} className="rounded-lg bg-marca-600 px-4 py-2 text-sm font-medium text-white hover:bg-marca-700 disabled:opacity-50">
              {guardando ? 'Guardando...' : 'Confirmar cierre'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
