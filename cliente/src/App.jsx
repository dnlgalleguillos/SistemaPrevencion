import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import { useInspectorActual } from './hooks/useInspectorActual';

import Dashboard              from './pages/Dashboard';
import InspeccionesUnificadas from './pages/Inspecciones/InspeccionesUnificadas';
import NuevaInspeccion        from './pages/NuevaInspeccion';
import DetalleInspeccion      from './pages/DetalleInspeccion';

import DashboardAccidentes from './pages/Accidentes/DashboardAccidentes';
import RegistrarEvento     from './pages/Accidentes/RegistrarEvento';
import Investigacion       from './pages/Accidentes/Investigacion';
import ListadoEventos      from './pages/Accidentes/ListadoEventos';
import EstadisticasDS67    from './pages/Accidentes/EstadisticasDS67';
import GenerarDIAT         from './pages/Accidentes/GenerarDIAT';

import AdministrarEPP        from './pages/EPP/AdministrarEPP';
import ProtocolosMinsal      from './pages/MINSAL/ProtocolosMinsal';
import GestionRIOHS          from './pages/RIOHS/GestionRIOHS';
import GestionMatrizIPER     from './pages/MatrizIPER/GestionMatrizIPER';
import GestionCapacitaciones from './pages/Capacitaciones/GestionCapacitaciones';
import GestionCPHS           from './pages/CPHS/GestionCPHS';
import GestionSGI            from './pages/SGI/GestionSGI';
import GestionProcedimientos from './pages/Procedimientos/GestionProcedimientos';

export default function App() {
  const { inspector, setInspector } = useInspectorActual();

  return (
    <BrowserRouter>
      <Layout inspector={inspector} setInspector={setInspector}>
        <Routes>
          <Route path="/" element={<Dashboard />} />

          {/* Módulo 1: Inspecciones unificadas (inspecciones + hallazgos + informes) */}
          <Route path="/inspecciones"          element={<InspeccionesUnificadas inspector={inspector} />} />
          <Route path="/inspecciones/nueva"    element={<NuevaInspeccion inspector={inspector} />} />
          <Route path="/inspecciones/:id/editar" element={<NuevaInspeccion inspector={inspector} />} />
          <Route path="/inspecciones/:id"      element={<DetalleInspeccion />} />

          {/* Redirects de rutas antiguas → tab correcto en /inspecciones */}
          <Route path="/hallazgos"   element={<Navigate to="/inspecciones" state={{ tab: 3 }} replace />} />
          <Route path="/informes"    element={<Navigate to="/inspecciones" state={{ tab: 4 }} replace />} />

          {/* Módulo 2: Gestión de Accidentes e Incidentes */}
          <Route path="/accidentes"              element={<DashboardAccidentes />} />
          <Route path="/accidentes/nuevo"        element={<RegistrarEvento />} />
          <Route path="/accidentes/listado"      element={<ListadoEventos />} />
          <Route path="/accidentes/estadisticas" element={<EstadisticasDS67 />} />
          <Route path="/accidentes/diat"         element={<GenerarDIAT />} />
          <Route path="/accidentes/diat/:id"     element={<GenerarDIAT />} />
          <Route path="/accidentes/:id/investigacion" element={<Investigacion />} />

          {/* Módulo 3: Administrar EPP */}
          <Route path="/epp"    element={<AdministrarEPP />} />

          {/* Módulo 4: Protocolos MINSAL */}
          <Route path="/minsal" element={<ProtocolosMinsal />} />

          {/* Módulo 5: RIOHS y Sistema Documental SST */}
          <Route path="/riohs"  element={<GestionRIOHS />} />

          {/* Módulo 6: Matriz IPER */}
          <Route path="/matriz-iper"    element={<GestionMatrizIPER />} />

          {/* Módulo 7: Capacitaciones */}
          <Route path="/capacitaciones" element={<GestionCapacitaciones />} />

          {/* Módulo 8: CPHS */}
          <Route path="/cphs"           element={<GestionCPHS />} />

          {/* Módulo 9: SGI — Sistema de Gestión Integrado */}
          <Route path="/sgi"            element={<GestionSGI />} />

          {/* Módulo 10: Procedimientos de Trabajo Seguro (PTS) */}
          <Route path="/procedimientos" element={<GestionProcedimientos />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
