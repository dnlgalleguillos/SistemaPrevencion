import { useState, useEffect } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import Tarjeta from '../comunes/Tarjeta';

const MESES_CORTOS = {
  '01': 'Ene', '02': 'Feb', '03': 'Mar', '04': 'Abr', '05': 'May', '06': 'Jun',
  '07': 'Jul', '08': 'Ago', '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dic',
};

export default function GraficoTendencia() {
  const [data, setData] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    fetch('/api/dashboard/tendencia')
      .then((r) => r.json())
      .then((d) => {
        setData(d.map((row) => ({
          ...row,
          label: MESES_CORTOS[row.mes.slice(5)] || row.mes,
        })));
        setCargando(false);
      })
      .catch(() => setCargando(false));
  }, []);

  return (
    <Tarjeta titulo="Tendencia últimos 6 meses" className="flex-1 flex flex-col">
      {cargando ? (
        <p style={{ padding: '12px 0', textAlign: 'center', fontSize: 13, color: '#94a3b8' }}>Cargando...</p>
      ) : (
        <div style={{ flex: 1, minHeight: 0, minWidth: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e2e8f0' }}
                labelStyle={{ fontWeight: 700, color: '#1e293b' }}
              />
              <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} />
              <Line type="monotone" dataKey="inspecciones" name="Inspecciones" stroke="#1e3a8a" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
              <Line type="monotone" dataKey="capacitaciones" name="Capacitaciones" stroke="#15803d" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
              <Line type="monotone" dataKey="accidentes" name="Accidentes" stroke="#dc2626" strokeWidth={2} dot={{ r: 3 }} activeDot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </Tarjeta>
  );
}
