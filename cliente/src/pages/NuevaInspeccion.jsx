// ============================================================
// PANTALLA 2 — Nueva Inspección
// Crea una inspección desde cero o continúa editando un borrador
// existente (ruta /inspecciones/:id/editar)
// ============================================================
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import { obtenerFechaHoraActual } from '../utils/fechas';
import { useConstantes } from '../hooks/useConstantes';
import Spinner from '../components/comunes/Spinner';
import FormularioEncabezado from '../components/inspecciones/FormularioEncabezado';
import ListaHallazgosFormulario from '../components/inspecciones/ListaHallazgosFormulario';
import FormularioHallazgo from '../components/inspecciones/FormularioHallazgo';
import CierreInspeccion from '../components/inspecciones/CierreInspeccion';

// Convierte un hallazgo recibido del backend al formato que usa el formulario
function mapearHallazgoBackend(h) {
  return {
    id: h.id,
    descripcion: h.descripcion,
    nivel_riesgo: h.nivel_riesgo,
    foto: h.foto_path,
    area_responsable: h.area_responsable,
    responsable_nombre: h.responsable_nombre,
    plazo_correccion: h.plazo_correccion,
    normativa: h.normativa || '',
  };
}

export default function NuevaInspeccion({ inspector }) {
  const { id } = useParams(); // presente solo cuando se edita un borrador
  const navigate = useNavigate();
  const { SECTORES, TIPOS_INSPECCION, NIVELES_RIESGO, NORMATIVAS, cargando: cargandoConstantes } = useConstantes();

  const [inspeccionId, setInspeccionId] = useState(id ? Number(id) : null);
  const [estadoOriginal, setEstadoOriginal] = useState(null);
  const [cargandoInspeccion, setCargandoInspeccion] = useState(Boolean(id));

  const [encabezado, setEncabezado] = useState(() => {
    const { fecha, hora } = obtenerFechaHoraActual();
    return { fecha, hora, sector: '', tipo: 'planeada', inspector_nombre: inspector || '' };
  });
  const [hallazgos, setHallazgos] = useState([]);
  const [observaciones, setObservaciones] = useState('');
  const [firma, setFirma] = useState(null);
  const [eliminados, setEliminados] = useState([]);
  const [guardando, setGuardando] = useState(false);

  const [modalAbierto, setModalAbierto] = useState(false);
  const [indiceEditando, setIndiceEditando] = useState(null);

  // Si el usuario aún no había definido su nombre de inspector cuando se
  // montó el formulario (selector en la barra de navegación), lo sincroniza
  // apenas esté disponible (solo para inspecciones nuevas, no al editar).
  useEffect(() => {
    if (!id && inspector && !encabezado.inspector_nombre) {
      setEncabezado((anterior) => ({ ...anterior, inspector_nombre: inspector }));
    }
  }, [inspector, id, encabezado.inspector_nombre]);

  // Carga una inspección existente (borrador) para continuar editándola
  useEffect(() => {
    if (!id) return;
    api
      .get(`/inspecciones/${id}`)
      .then(({ data }) => {
        setEstadoOriginal(data.estado);
        setEncabezado({
          fecha: data.fecha,
          hora: data.hora,
          sector: data.sector,
          tipo: data.tipo,
          inspector_nombre: data.inspector_nombre,
        });
        setObservaciones(data.observaciones || '');
        setFirma(data.firma_inspector || null);
        setHallazgos(data.hallazgos.map(mapearHallazgoBackend));
      })
      .finally(() => setCargandoInspeccion(false));
  }, [id]);

  function abrirNuevoHallazgo() {
    setIndiceEditando(null);
    setModalAbierto(true);
  }

  function abrirEdicionHallazgo(indice) {
    setIndiceEditando(indice);
    setModalAbierto(true);
  }

  function guardarHallazgoLocal(datos) {
    if (indiceEditando === null) {
      setHallazgos((anterior) => [...anterior, datos]);
    } else {
      setHallazgos((anterior) => anterior.map((h, i) => (i === indiceEditando ? { ...h, ...datos } : h)));
    }
    setModalAbierto(false);
  }

  function eliminarHallazgo(indice) {
    const hallazgo = hallazgos[indice];
    if (hallazgo.id) setEliminados((anterior) => [...anterior, hallazgo.id]);
    setHallazgos((anterior) => anterior.filter((_, i) => i !== indice));
  }

  function construirFormData(hallazgo) {
    const formData = new FormData();
    formData.append('descripcion', hallazgo.descripcion);
    formData.append('nivel_riesgo', hallazgo.nivel_riesgo);
    formData.append('area_responsable', hallazgo.area_responsable);
    formData.append('responsable_nombre', hallazgo.responsable_nombre);
    formData.append('plazo_correccion', hallazgo.plazo_correccion);
    formData.append('normativa', hallazgo.normativa || '');
    if (hallazgo.foto instanceof File) formData.append('foto', hallazgo.foto);
    return formData;
  }

  async function guardar(estadoFinal) {
    if (!encabezado.sector || !encabezado.tipo || !encabezado.inspector_nombre) {
      alert('Complete el encabezado de la inspección (sector, tipo e inspector) antes de guardar.');
      return;
    }
    if (estadoFinal === 'finalizada' && hallazgos.length === 0) {
      // eslint-disable-next-line no-alert
      if (!window.confirm('No ha registrado hallazgos. ¿Desea finalizar la inspección igualmente?')) return;
    }

    setGuardando(true);
    try {
      let idActual = inspeccionId;
      const payload = { ...encabezado, observaciones, firma_inspector: firma, estado: estadoFinal };

      if (idActual) {
        await api.put(`/inspecciones/${idActual}`, payload);
      } else {
        const { data } = await api.post('/inspecciones', payload);
        idActual = data.id;
        setInspeccionId(idActual);
      }

      // Elimina del backend los hallazgos quitados durante la edición de un borrador
      await Promise.all(eliminados.map((idHallazgo) => api.delete(`/hallazgos/${idHallazgo}`)));

      // Crea los hallazgos nuevos y actualiza los existentes
      for (const hallazgo of hallazgos) {
        const formData = construirFormData(hallazgo);
        if (hallazgo.id) {
          await api.put(`/hallazgos/${hallazgo.id}`, formData);
        } else {
          await api.post(`/inspecciones/${idActual}/hallazgos`, formData);
        }
      }

      navigate('/inspecciones');
    } catch (error) {
      alert(`Error al guardar la inspección: ${error.response?.data?.error || error.message}`);
    } finally {
      setGuardando(false);
    }
  }

  if (cargandoConstantes || cargandoInspeccion) return <Spinner texto="Preparando formulario..." />;

  const soloLectura = estadoOriginal === 'finalizada';

  return (
    <div className="space-y-4 pb-8">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">
          {inspeccionId ? 'Editar inspección (borrador)' : 'Nueva inspección'}
        </h1>
      </div>

      {soloLectura && (
        <div className="rounded-lg border border-yellow-300 bg-yellow-50 p-3 text-sm text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-300">
          Esta inspección ya fue finalizada y no puede modificarse.
        </div>
      )}

      <FormularioEncabezado
        encabezado={encabezado}
        setEncabezado={setEncabezado}
        sectores={SECTORES}
        tipos={TIPOS_INSPECCION}
        soloLectura={soloLectura}
      />

      <ListaHallazgosFormulario
        hallazgos={hallazgos}
        onAgregar={abrirNuevoHallazgo}
        onEditar={abrirEdicionHallazgo}
        onEliminar={eliminarHallazgo}
      />

      {!soloLectura && (
        <CierreInspeccion
          observaciones={observaciones}
          setObservaciones={setObservaciones}
          setFirma={setFirma}
          onGuardarBorrador={() => guardar('borrador')}
          onFinalizar={() => guardar('finalizada')}
          guardando={guardando}
        />
      )}

      <FormularioHallazgo
        abierto={modalAbierto}
        onCerrar={() => setModalAbierto(false)}
        onGuardar={guardarHallazgoLocal}
        nivelesRiesgo={NIVELES_RIESGO}
        normativas={NORMATIVAS}
        hallazgoInicial={indiceEditando !== null ? hallazgos[indiceEditando] : null}
      />
    </div>
  );
}
