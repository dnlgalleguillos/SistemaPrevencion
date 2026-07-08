// ============================================================
// Contenedor tipo tarjeta reutilizable en todas las pantallas
// ============================================================
export default function Tarjeta({ titulo, acciones, className = '', children }) {
  return (
    <div
      className={`rounded-xl bg-white p-6 shadow-[0_1px_3px_rgba(0,0,0,0.1),0_4px_12px_rgba(0,0,0,0.05)] dark:bg-marca-800/40 ${className}`}
    >
      {(titulo || acciones) && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {titulo && <h3 className="text-base font-semibold text-slate-800 dark:text-gray-200">{titulo}</h3>}
          {acciones}
        </div>
      )}
      {children}
    </div>
  );
}
