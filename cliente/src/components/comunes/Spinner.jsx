// ============================================================
// Indicador de carga reutilizable
// ============================================================
export default function Spinner({ texto = 'Cargando...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10 text-marca-600 dark:text-marca-300">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-marca-200 border-t-marca-600 dark:border-marca-700 dark:border-t-marca-300" />
      <span className="text-sm">{texto}</span>
    </div>
  );
}
