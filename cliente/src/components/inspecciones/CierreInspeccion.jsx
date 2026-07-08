// ============================================================
// Cierre de la inspección: observaciones generales, firma del
// inspector y botones de guardar borrador / finalizar
// ============================================================
import Tarjeta from '../comunes/Tarjeta';
import FirmaCanvas from '../comunes/FirmaCanvas';

export default function CierreInspeccion({ observaciones, setObservaciones, setFirma, onGuardarBorrador, onFinalizar, guardando }) {
  return (
    <Tarjeta titulo="3. Cierre de la inspección">
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Observaciones generales</label>
          <textarea
            value={observaciones}
            onChange={(e) => setObservaciones(e.target.value)}
            rows={3}
            placeholder="Comentarios generales sobre el recorrido, condiciones generales, etc."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 dark:border-marca-600 dark:bg-marca-800 dark:text-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-600 dark:text-gray-300">Firma del inspector</label>
          <FirmaCanvas onCambiar={setFirma} />
        </div>

        <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={guardando}
            onClick={onGuardarBorrador}
            className="rounded-lg border border-marca-600 px-4 py-2.5 text-sm font-semibold text-marca-700 hover:bg-marca-50 disabled:opacity-50 dark:text-marca-200 dark:hover:bg-marca-800"
          >
            Guardar borrador
          </button>
          <button
            type="button"
            disabled={guardando}
            onClick={onFinalizar}
            className="rounded-lg bg-marca-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-marca-700 disabled:opacity-50"
          >
            {guardando ? 'Guardando...' : 'Finalizar inspección'}
          </button>
        </div>
      </div>
    </Tarjeta>
  );
}
