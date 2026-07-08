// ============================================================
// PANTALLA B — Registrar Accidente/Incidente (wizard de 3 pasos)
// ============================================================
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { useConstantes } from '../../hooks/useConstantes';
import Spinner from '../../components/comunes/Spinner';
import WizardEvento from '../../components/Accidentes/WizardEvento';

export default function RegistrarEvento() {
  const navigate = useNavigate();
  const { SECTORES, TIPOS_EVENTO, cargando: cargandoConstantes } = useConstantes();
  const [guardando, setGuardando] = useState(false);

  async function guardarEvento(form, continuarInvestigacion) {
    setGuardando(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([clave, valor]) => {
        if (clave === 'fotos') return;
        if (valor === null || valor === undefined) return;
        formData.append(clave, typeof valor === 'boolean' ? String(valor) : valor);
      });
      form.fotos.filter((foto) => foto instanceof File).forEach((foto) => formData.append('fotos', foto));

      const { data } = await api.post('/accidentes', formData);
      navigate(continuarInvestigacion ? `/accidentes/${data.id}/investigacion` : '/accidentes/listado');
    } catch (error) {
      alert(`No se pudo registrar el evento: ${error.response?.data?.error || error.message}`);
    } finally {
      setGuardando(false);
    }
  }

  if (cargandoConstantes) return <Spinner texto="Preparando formulario..." />;

  return (
    <div className="space-y-4 pb-8">
      <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">Registrar Accidente / Incidente</h1>
      <WizardEvento tiposEvento={TIPOS_EVENTO} sectores={SECTORES} onGuardar={guardarEvento} guardando={guardando} />
    </div>
  );
}
