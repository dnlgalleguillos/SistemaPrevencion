// ============================================================
// PANTALLA 4 — Gestión de Hallazgos
// Los hallazgos críticos siempre se muestran al tope (orden definido
// en el backend: hallazgo.model.js -> listar())
// ============================================================
import { useEffect, useState } from 'react';
import { useHallazgos } from '../hooks/useHallazgos';
import { useConstantes } from '../hooks/useConstantes';
import api from '../utils/api';
import Spinner from '../components/comunes/Spinner';
import Tarjeta from '../components/comunes/Tarjeta';
import FiltrosHallazgos from '../components/hallazgos/FiltrosHallazgos';
import TarjetaHallazgo from '../components/hallazgos/TarjetaHallazgo';
import ModalCerrarHallazgo from '../components/hallazgos/ModalCerrarHallazgo';

export default function GestionHallazgos() {
  const { hallazgos, filtros, setFiltros, cargando, recargar } = useHallazgos();
  const { SECTORES, NIVELES_RIESGO } = useConstantes();
  const [responsables, setResponsables] = useState([]);
  const [hallazgoSeleccionado, setHallazgoSeleccionado] = useState(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    api.get('/hallazgos/utilidades/responsables').then(({ data }) => setResponsables(data));
  }, []);

  async function confirmarCierre({ accion_correctiva, foto, fecha_cierre }) {
    setGuardando(true);
    try {
      const formData = new FormData();
      formData.append('accion_correctiva', accion_correctiva);
      formData.append('fecha_cierre', fecha_cierre);
      if (foto) formData.append('foto', foto);

      await api.put(`/hallazgos/${hallazgoSeleccionado.id}/cerrar`, formData);
      setHallazgoSeleccionado(null);
      recargar();
    } catch (error) {
      alert(`No se pudo cerrar el hallazgo: ${error.response?.data?.error || error.message}`);
    } finally {
      setGuardando(false);
    }
  }

  const criticosAbiertos = hallazgos.filter((h) => h.nivel_riesgo === 'critico' && h.estado !== 'cerrado').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">Gestión de Hallazgos</h1>
        {criticosAbiertos > 0 && (
          <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-600">
            {criticosAbiertos} crítico(s) abierto(s)
          </span>
        )}
      </div>

      <FiltrosHallazgos
        filtros={filtros}
        setFiltros={setFiltros}
        sectores={SECTORES}
        responsables={responsables}
        nivelesRiesgo={NIVELES_RIESGO}
      />

      <Tarjeta>
        {cargando ? (
          <Spinner />
        ) : hallazgos.length === 0 ? (
          <p className="py-8 text-center text-sm text-gray-500 dark:text-gray-400">No hay hallazgos que coincidan con los filtros.</p>
        ) : (
          <div className="space-y-3">
            {hallazgos.map((h) => (
              <TarjetaHallazgo key={h.id} hallazgo={h} onCerrar={setHallazgoSeleccionado} />
            ))}
          </div>
        )}
      </Tarjeta>

      <ModalCerrarHallazgo
        hallazgo={hallazgoSeleccionado}
        onCerrar={() => setHallazgoSeleccionado(null)}
        onConfirmar={confirmarCierre}
        guardando={guardando}
      />
    </div>
  );
}
