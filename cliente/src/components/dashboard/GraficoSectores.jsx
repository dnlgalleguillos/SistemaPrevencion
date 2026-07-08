// ============================================================
// Gráfico de barras: hallazgos activos por sector de la tienda
// ============================================================
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import Tarjeta from '../comunes/Tarjeta';

export default function GraficoSectores({ datos = [] }) {
  if (datos.length === 0) {
    return (
      <Tarjeta titulo="Hallazgos activos por sector">
        <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
          No hay hallazgos activos registrados por sector.
        </p>
      </Tarjeta>
    );
  }

  return (
    <Tarjeta titulo="Hallazgos activos por sector">
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={datos} layout="vertical" margin={{ left: 10, right: 20, top: 5, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
            <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
            <YAxis
              type="category"
              dataKey="sector"
              width={150}
              tick={{ fontSize: 12, fill: '#94a3b8' }}
              tickFormatter={(valor) => (valor.length > 22 ? `${valor.slice(0, 22)}…` : valor)}
            />
            <Tooltip />
            <Bar dataKey="total" name="Hallazgos activos" fill="#1e3a8a" radius={[0, 4, 4, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </Tarjeta>
  );
}
