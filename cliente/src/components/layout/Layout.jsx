// ============================================================
// Layout general: navbar fija + contenedor de contenido responsive
// ============================================================
import Navbar from './Navbar';
import { useTema } from '../../hooks/useTema';

export default function Layout({ inspector, setInspector, children }) {
  const { oscuro, alternarTema } = useTema();

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-marca-900">
      <Navbar inspector={inspector} oscuro={oscuro} alternarTema={alternarTema} />
      <main className="mx-auto max-w-7xl px-6 py-4 sm:py-6">{children}</main>
    </div>
  );
}
