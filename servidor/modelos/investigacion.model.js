// ============================================================
// Modelo de datos: Investigación de Accidentes (5 Porqués + Ishikawa)
// ============================================================
const { db } = require('../config/db');

const CAMPOS = [
  'metodo', 'por_que_1', 'por_que_2', 'por_que_3', 'por_que_4', 'por_que_5',
  'causa_raiz', 'plan_accion', 'ishikawa_mano_obra', 'ishikawa_maquina',
  'ishikawa_metodo', 'ishikawa_material', 'ishikawa_medio_ambiente', 'ishikawa_medicion',
];

function obtenerPorAccidenteId(accidenteId) {
  return db.prepare('SELECT * FROM investigaciones WHERE accidente_id = ?').get(accidenteId) || null;
}

// Inserta o actualiza la investigación de un accidente. Solo se sobrescriben
// los campos provistos en `datos`; el resto conserva su valor anterior, ya
// que ambas pestañas (5 Porqués e Ishikawa) guardan progresivamente sobre
// la misma fila de investigación.
function upsert(accidenteId, datos) {
  const existente = obtenerPorAccidenteId(accidenteId);

  if (!existente) {
    const parametros = { accidente_id: accidenteId };
    CAMPOS.forEach((campo) => { parametros[campo] = datos[campo] ?? null; });

    db.prepare(`
      INSERT INTO investigaciones (accidente_id, ${CAMPOS.join(', ')})
      VALUES (@accidente_id, ${CAMPOS.map((c) => `@${c}`).join(', ')})
    `).run(parametros);
  } else {
    const parametros = { accidente_id: accidenteId };
    CAMPOS.forEach((campo) => { parametros[campo] = datos[campo] ?? null; });

    db.prepare(`
      UPDATE investigaciones
      SET ${CAMPOS.map((c) => `${c} = COALESCE(@${c}, ${c})`).join(', ')}
      WHERE accidente_id = @accidente_id
    `).run(parametros);
  }

  return obtenerPorAccidenteId(accidenteId);
}

module.exports = { obtenerPorAccidenteId, upsert };
