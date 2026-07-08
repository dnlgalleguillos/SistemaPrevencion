// ============================================================
// PANTALLA 1 — Dashboard de Inspecciones
// ============================================================
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDashboard } from '../hooks/useDashboard';
import api from '../utils/api';
import Spinner from '../components/comunes/Spinner';
import Tarjeta from '../components/comunes/Tarjeta';
import ContadorMes from '../components/dashboard/ContadorMes';
import TarjetasRiesgo from '../components/dashboard/TarjetasRiesgo';
import DonutHallazgosSector from '../components/Inspecciones/DonutHallazgosSector';
import HallazgosAntiguos from '../components/dashboard/HallazgosAntiguos';
import ProximasInspecciones from '../components/dashboard/ProximasInspecciones';
import AccesosRapidos from '../components/dashboard/AccesosRapidos';
import PanelAlertas from '../components/dashboard/PanelAlertas';
import GraficoTendencia from '../components/dashboard/GraficoTendencia';
import WidgetCapacitaciones from '../components/dashboard/WidgetCapacitaciones';

export default function Dashboard() {
  const { datos, cargando, error, recargar } = useDashboard();
  const [accidentesDelMes, setAccidentesDelMes] = useState(null);

  useEffect(() => {
    api.get('/accidentes/dashboard/resumen').then(({ data }) => {
      setAccidentesDelMes(data.totalAccidentes + data.totalIncidentes + data.totalCasiAccidentes);
    });
  }, []);

  if (cargando) return <Spinner texto="Cargando dashboard..." />;
  if (error) {
    return (
      <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-red-700 dark:bg-red-900/20 dark:text-red-300">
        Ocurrió un error al cargar el dashboard: {error}
        <button onClick={recargar} className="ml-3 underline">
          Reintentar
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Encabezado + accesos rápidos */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">Dashboard General</h1>
        <AccesosRapidos />
      </div>

      {/* KPIs principales */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ContadorMes
          realizadas={datos.inspeccionesDelMes.realizadas}
          programadas={datos.inspeccionesDelMes.programadas}
        />
        <TarjetasRiesgo porRiesgo={datos.hallazgosPorRiesgo} />
      </div>

      {/* Banner accidentes */}
      {accidentesDelMes !== null && (
        <Tarjeta className="flex items-center justify-between">
          <p className="text-sm font-medium text-gray-600 dark:text-gray-300">
            🚨 Accidentes este mes: <span className="font-bold text-red-600 dark:text-red-300">{accidentesDelMes}</span>
          </p>
          <Link to="/accidentes" className="text-sm font-medium text-marca-500 hover:text-marca-900 dark:text-marca-300">
            Ver módulo de accidentes →
          </Link>
        </Tarjeta>
      )}

      {/* Panel de alertas consolidado */}
      <PanelAlertas />

      {/* Donut sectores + Próximas inspecciones */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          <DonutHallazgosSector />
        </div>
        <div className="lg:col-span-2">
          <ProximasInspecciones />
        </div>
      </div>

      {/* Tendencia 6 meses + Widget capacitaciones */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-5 lg:items-stretch">
        <div className="flex flex-col lg:col-span-3">
          <GraficoTendencia />
        </div>
        <div className="flex flex-col lg:col-span-2">
          <WidgetCapacitaciones />
        </div>
      </div>

      <HallazgosAntiguos hallazgos={datos.hallazgosMasAntiguos} />
    </div>
  );
}
