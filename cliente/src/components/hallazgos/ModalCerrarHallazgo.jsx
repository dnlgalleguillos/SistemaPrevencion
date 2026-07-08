// ============================================================
// Modal "CERRAR HALLAZGO": acción correctiva, evidencia fotográfica
// y fecha real de cierre
// ============================================================
import { useEffect, useState } from 'react';
import Modal from '../comunes/Modal';
import CapturaFoto from '../comunes/CapturaFoto';

export default function ModalCerrarHallazgo({ hallazgo, onCerrar, onConfirmar, guardando }) {
  const [accionCorrectiva, setAccionCorrectiva] = useState('');
  const [foto, setFoto] = useState(null);
  const [fechaCierre, setFechaCierre] = useState(() => new Date().toISOString().slice(0, 10));

  useEffect(() => {
    if (hallazgo) {
      setAccionCorrectiva('');
      setFoto(null);
      setFechaCierre(new Date().toISOString().slice(0, 10));
    }
  }, [hallazgo]);

  function manejarSubmit(evento) {
    evento.preventDefault();
    if (!accionCorrectiva.trim()) {
      alert('Describa la acción correctiva tomada.');
      return;
    }
    onConfirmar({ accion_correctiva: accionCorrectiva, foto, fecha_cierre: fechaCierre });
  }

  return (
    <Modal abierto={Boolean(hallazgo)} titulo="Cerrar hallazgo" onCerrar={onCerrar}>
      {hallazgo && (
        <form onSubmit={manejarSubmit} className="space-y-4">
          <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-600 dark:bg-marca-800/50 dark:text-gray-300">{hallazgo.descripcion}</p>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Acción correctiva tomada *</label>
            <textarea
              value={accionCorrectiva}
              onChange={(e) => setAccionCorrectiva(e.target.value)}
              rows={3}
              placeholder="Describa la corrección implementada..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Foto de evidencia del cierre</label>
            <CapturaFoto archivo={foto} onCambiar={setFoto} etiqueta="Adjuntar evidencia" />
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
