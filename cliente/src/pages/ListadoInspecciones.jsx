// ============================================================
// PANTALLA 3 — Listado de Inspecciones
// ============================================================
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useInspecciones } from '../hooks/useInspecciones';
import { useConstantes } from '../hooks/useConstantes';
import api from '../utils/api';
import { generarPDFInspeccion } from '../utils/pdf';
import Spinner from '../components/comunes/Spinner';
import Tarjeta from '../components/comunes/Tarjeta';
import FiltrosInspecciones from '../components/inspecciones/FiltrosInspecciones';
import TablaInspecciones from '../components/inspecciones/TablaInspecciones';

export default function ListadoInspecciones() {
  const { inspecciones, filtros, setFiltros, cargando } = useInspecciones();
  const { SECTORES } = useConstantes();
  const navigate = useNavigate();
  const [inspectores, setInspectores] = useState([]);
  const [generandoPdfId, setGenerandoPdfId] = useState(null);

  useEffect(() => {
    api.get('/inspecciones/utilidades/inspectores').then(({ data }) => setInspectores(data));
  }, []);

  async function generarPdf(id) {
    setGenerandoPdfId(id);
    try {
      const { data } = await api.get(`/inspecciones/${id}`);
      await generarPDFInspeccion(data);
    } catch (error) {
      alert(`No se pudo generar el PDF: ${error.message}`);
    } finally {
      setGenerandoPdfId(null);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">Listado de Inspecciones</h1>
        <button
          onClick={() => navigate('/inspecciones/nueva')}
          className="rounded-lg bg-marca-600 px-4 py-2 text-sm font-medium text-white hover:bg-marca-700"
        >
          + Nueva inspección
        </button>
      </div>

      <FiltrosInspecciones filtros={filtros} setFiltros={setFiltros} sectores={SECTORES} inspectores={inspectores} />

      <Tarjeta>
        {cargando ? (
          <Spinner />
        ) : (
          <TablaInspecciones
            inspecciones={inspecciones}
            onVerDetalle={(id) => navigate(`/inspecciones/${id}`)}
            onEditar={(id) => navigate(`/inspecciones/${id}/editar`)}
            onGenerarPDF={generarPdf}
            generandoPdfId={generandoPdfId}
          />
        )}
      </Tarjeta>
    </div>
  );
}
