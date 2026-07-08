// ============================================================
// PANTALLA F — Generar DIAT / DIEP en PDF
// ============================================================
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../../utils/api';
import { generarDIAT_DIEP } from '../../utils/diat';
import Tarjeta from '../../components/comunes/Tarjeta';
import FirmaCanvas from '../../components/comunes/FirmaCanvas';

const EMPLEADOR_INICIAL = {
  razonSocial: 'Gestión de Seguridad',
  rut: '',
  direccion: 'Av. Balmaceda, Calama, Región de Antofagasta',
  actividadEconomica: 'Centro comercial / Retail',
};

const EVENTO_VACIO = {
  trabajador_nombre: '', trabajador_rut: '', trabajador_cargo: '',
  es_contratista: false, empresa_contratista: '',
  fecha: '', hora: '', sector_ocurrencia: '', descripcion_hecho: '', atencion_medica: '',
};

export default function GenerarDIAT() {
  const { id } = useParams();
  const [eventos, setEventos] = useState([]);
  const [tipo, setTipo] = useState('DIAT');
  const [empleador, setEmpleador] = useState(EMPLEADOR_INICIAL);
  const [evento, setEvento] = useState(EVENTO_VACIO);
  const [diagnostico, setDiagnostico] = useState('');
  const [firma, setFirma] = useState(null);
  const [generando, setGenerando] = useState(false);

  useEffect(() => {
    api.get('/accidentes').then(({ data }) => setEventos(data));
  }, []);

  useEffect(() => {
    if (!id) return;
    api.get(`/accidentes/${id}`).then(({ data }) => aplicarEvento(data));
  }, [id]);

  function aplicarEvento(data) {
    setEvento({
      trabajador_nombre: data.trabajador_nombre,
      trabajador_rut: data.trabajador_rut,
      trabajador_cargo: data.trabajador_cargo,
      es_contratista: Boolean(data.es_contratista),
      empresa_contratista: data.empresa_contratista || '',
      fecha: data.fecha,
      hora: data.hora,
      sector_ocurrencia: data.sector_ocurrencia,
      descripcion_hecho: data.descripcion_hecho,
      atencion_medica: data.atencion_medica || '',
    });
    setTipo(data.tipo_evento === 'enfermedad_profesional' ? 'DIEP' : 'DIAT');
  }

  function seleccionarEvento(idSeleccionado) {
    if (!idSeleccionado) {
      setEvento(EVENTO_VACIO);
      return;
    }
    api.get(`/accidentes/${idSeleccionado}`).then(({ data }) => aplicarEvento(data));
  }

  function actualizarEvento(campo, valor) {
    setEvento((anterior) => ({ ...anterior, [campo]: valor }));
  }

  function generar() {
    if (!evento.trabajador_nombre || !evento.fecha || !evento.descripcion_hecho) {
      alert('Complete al menos el nombre del trabajador, la fecha y la descripción del evento.');
      return;
    }
    setGenerando(true);
    try {
      generarDIAT_DIEP({ tipo, empleador, trabajador: evento, evento, diagnostico, firmaBase64: firma });
    } finally {
      setGenerando(false);
    }
  }

  return (
    <div className="space-y-4 pb-8">
      <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">Generar DIAT / DIEP</h1>

      <Tarjeta titulo="Tipo de documento">
        <div className="flex gap-2">
          {[
            { valor: 'DIAT', etiqueta: 'DIAT (accidente)' },
            { valor: 'DIEP', etiqueta: 'DIEP (enfermedad profesional)' },
          ].map((opcion) => (
            <button
              key={opcion.valor}
              type="button"
              onClick={() => setTipo(opcion.valor)}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                tipo === opcion.valor
                  ? 'border-marca-600 bg-marca-600 text-white'
                  : 'border-gray-300 text-gray-600 hover:bg-gray-50 dark:border-marca-600 dark:text-gray-300 dark:hover:bg-marca-800'
              }`}
            >
              {opcion.etiqueta}
            </button>
          ))}
        </div>

        <div className="mt-4">
          <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Cargar datos desde un evento registrado (opcional)</label>
          <select
            defaultValue={id || ''}
            onChange={(e) => seleccionarEvento(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
          >
            <option value="">Ingresar datos manualmente...</option>
            {eventos.map((ev) => (
              <option key={ev.id} value={ev.id}>
                #{ev.id} · {ev.trabajador_nombre} · {ev.fecha}
              </option>
            ))}
          </select>
        </div>
      </Tarjeta>

      <Tarjeta titulo="1. Datos del empleador">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Razón social</label>
            <input type="text" value={empleador.razonSocial} onChange={(e) => setEmpleador((a) => ({ ...a, razonSocial: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">RUT empresa</label>
            <input type="text" value={empleador.rut} onChange={(e) => setEmpleador((a) => ({ ...a, rut: e.target.value }))} placeholder="XX.XXX.XXX-X" className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Dirección</label>
            <input type="text" value={empleador.direccion} onChange={(e) => setEmpleador((a) => ({ ...a, direccion: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Actividad económica</label>
            <input type="text" value={empleador.actividadEconomica} onChange={(e) => setEmpleador((a) => ({ ...a, actividadEconomica: e.target.value }))} className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white" />
          </div>
        </div>
      </Tarjeta>

      <Tarjeta titulo={`2. Datos del trabajador ${tipo === 'DIEP' ? 'afectado' : 'accidentado'}`}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Nombre completo *</label>
            <input type="text" value={evento.trabajador_nombre} onChange={(e) => actualizarEvento('trabajador_nombre', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">RUT</label>
            <input type="text" value={evento.trabajador_rut} onChange={(e) => actualizarEvento('trabajador_rut', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Cargo</label>
            <input type="text" value={evento.trabajador_cargo} onChange={(e) => actualizarEvento('trabajador_cargo', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Empresa contratista (si aplica)</label>
            <input type="text" value={evento.empresa_contratista} onChange={(e) => actualizarEvento('empresa_contratista', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white" />
          </div>
        </div>
      </Tarjeta>

      <Tarjeta titulo={tipo === 'DIEP' ? '3. Datos de la enfermedad profesional' : '3. Datos del accidente'}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Fecha *</label>
            <input type="date" value={evento.fecha} onChange={(e) => actualizarEvento('fecha', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Hora</label>
            <input type="time" value={evento.hora} onChange={(e) => actualizarEvento('hora', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Sector de ocurrencia</label>
            <input type="text" value={evento.sector_ocurrencia} onChange={(e) => actualizarEvento('sector_ocurrencia', e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Descripción del accidente *</label>
            <textarea value={evento.descripcion_hecho} onChange={(e) => actualizarEvento('descripcion_hecho', e.target.value)} rows={3} className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white" />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Diagnóstico *</label>
            <textarea value={diagnostico} onChange={(e) => setDiagnostico(e.target.value)} rows={2} placeholder="Diagnóstico médico..." className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white" />
          </div>
        </div>
      </Tarjeta>

      <Tarjeta titulo="Firma del prevencionista">
        <FirmaCanvas onCambiar={setFirma} />
      </Tarjeta>

      <button
        onClick={generar}
        disabled={generando}
        className="w-full rounded-lg bg-marca-600 px-4 py-3 text-sm font-semibold text-white hover:bg-marca-700 disabled:opacity-50 sm:w-auto"
      >
        {generando ? 'Generando PDF...' : `🧾 Generar ${tipo} en PDF`}
      </button>
    </div>
  );
}
