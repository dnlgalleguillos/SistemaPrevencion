// ============================================================
// PANTALLA D — Listado de Eventos (Accidentes/Incidentes)
// ============================================================
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAccidentes } from '../../hooks/useAccidentes';
import { useConstantes } from '../../hooks/useConstantes';
import { formatFecha } from '../../utils/fechas';
import { INFO_TIPO_EVENTO, INFO_ESTADO_ACCIDENTE } from '../../utils/accidentes';
import Spinner from '../../components/comunes/Spinner';
import Tarjeta from '../../components/comunes/Tarjeta';
import Modal from '../../components/comunes/Modal';

export default function ListadoEventos() {
  const { accidentes, filtros, setFiltros, cargando } = useAccidentes();
  const { SECTORES, TIPOS_EVENTO, ESTADOS_ACCIDENTE } = useConstantes();
  const navigate = useNavigate();
  const [eventoVer, setEventoVer] = useState(null);

  function actualizar(campo, valor) {
    setFiltros((anterior) => ({ ...anterior, [campo]: valor || undefined }));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">Listado de Eventos</h1>
        <button onClick={() => navigate('/accidentes/nuevo')} className="rounded-lg bg-marca-600 px-4 py-2 text-sm font-medium text-white hover:bg-marca-700">
          + Registrar evento
        </button>
      </div>

      <Tarjeta titulo="Filtros" acciones={<button onClick={() => setFiltros({})} className="text-xs font-medium text-marca-600 underline dark:text-marca-300">Limpiar</button>}>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Tipo de evento</label>
            <select
              value={filtros.tipoEvento || ''}
              onChange={(e) => actualizar('tipoEvento', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-marca-600 dark:bg-marca-800 dark:text-white"
            >
              <option value="">Todos</option>
              {TIPOS_EVENTO.map((t) => (
                <option key={t.valor} value={t.valor}>{t.etiqueta}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Mes</label>
            <input
              type="month"
              value={filtros.mes || ''}
              onChange={(e) => actualizar('mes', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-marca-600 dark:bg-marca-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Sector</label>
            <select
              value={filtros.sector || ''}
              onChange={(e) => actualizar('sector', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-marca-600 dark:bg-marca-800 dark:text-white"
            >
              <option value="">Todos</option>
              {SECTORES.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-500 dark:text-gray-400">Estado</label>
            <select
              value={filtros.estado || ''}
              onChange={(e) => actualizar('estado', e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-2 py-1.5 text-sm dark:border-marca-600 dark:bg-marca-800 dark:text-white"
            >
              <option value="">Todos</option>
              {ESTADOS_ACCIDENTE.map((e) => (
                <option key={e} value={e}>{INFO_ESTADO_ACCIDENTE[e]?.etiqueta || e}</option>
              ))}
            </select>
          </div>
        </div>
      </Tarjeta>

      <Tarjeta>
        {cargando ? (
          <Spinner />
        ) : accidentes.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">No hay eventos que coincidan con los filtros.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-gray-200 text-xs uppercase text-gray-500 dark:border-marca-700 dark:text-gray-400">
                  <th className="py-2 pr-3">Fecha</th>
                  <th className="py-2 pr-3">Tipo</th>
                  <th className="py-2 pr-3">Trabajador</th>
                  <th className="py-2 pr-3">Sector</th>
                  <th className="py-2 pr-3 text-center">Días perdidos</th>
                  <th className="py-2 pr-3">Estado investigación</th>
                  <th className="py-2 pr-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-marca-800">
                {accidentes.map((evento) => (
                  <tr key={evento.id} className="hover:bg-gray-50 dark:hover:bg-marca-800/40">
                    <td className="py-2.5 pr-3 whitespace-nowrap">{formatFecha(evento.fecha)} <span className="text-gray-400">{evento.hora}</span></td>
                    <td className="py-2.5 pr-3">
                      <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${INFO_TIPO_EVENTO[evento.tipo_evento].badge}`}>
                        {INFO_TIPO_EVENTO[evento.tipo_evento].icono} {INFO_TIPO_EVENTO[evento.tipo_evento].etiqueta}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3">{evento.trabajador_nombre}</td>
                    <td className="py-2.5 pr-3">{evento.sector_ocurrencia}</td>
                    <td className="py-2.5 pr-3 text-center">{evento.dias_perdidos}</td>
                    <td className="py-2.5 pr-3">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${INFO_ESTADO_ACCIDENTE[evento.estado]?.clase}`}>
                        {INFO_ESTADO_ACCIDENTE[evento.estado]?.etiqueta || evento.estado}
                      </span>
                    </td>
                    <td className="py-2.5 pr-3 text-right">
                      <div className="flex justify-end gap-2 text-xs font-medium">
                        <button onClick={() => setEventoVer(evento)} className="text-marca-600 hover:underline dark:text-marca-300">Ver</button>
                        <button onClick={() => navigate(`/accidentes/${evento.id}/investigacion`)} className="text-gray-600 hover:underline dark:text-gray-300">Investigar</button>
                        <button onClick={() => navigate(`/accidentes/diat/${evento.id}`)} className="text-yellow-700 hover:underline dark:text-yellow-400">DIAT</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Tarjeta>

      <Modal abierto={Boolean(eventoVer)} titulo="Detalle del evento" onCerrar={() => setEventoVer(null)} ancho="max-w-2xl">
        {eventoVer && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${INFO_TIPO_EVENTO[eventoVer.tipo_evento].badge}`}>
                {INFO_TIPO_EVENTO[eventoVer.tipo_evento].icono} {INFO_TIPO_EVENTO[eventoVer.tipo_evento].etiqueta}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">{formatFecha(eventoVer.fecha)} {eventoVer.hora}</span>
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-200">
              <span className="font-medium">{eventoVer.trabajador_nombre}</span> ({eventoVer.trabajador_cargo}) · {eventoVer.sector_ocurrencia}
            </p>
            <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600 dark:bg-marca-800/50 dark:text-gray-300">{eventoVer.descripcion_hecho}</p>
            {eventoVer.testigos && <p className="text-sm text-gray-600 dark:text-gray-300"><span className="font-medium">Testigos:</span> {eventoVer.testigos}</p>}
            {eventoVer.atencion_medica && <p className="text-sm text-gray-600 dark:text-gray-300"><span className="font-medium">Atención médica:</span> {eventoVer.atencion_medica}</p>}
            {eventoVer.fotos && (
              <div className="flex flex-wrap gap-2">
                {JSON.parse(eventoVer.fotos).map((foto) => (
                  <img key={foto} src={foto} alt="Foto del evento" className="h-20 w-20 rounded-lg object-cover" />
                ))}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
