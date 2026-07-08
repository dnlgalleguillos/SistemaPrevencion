const { db } = require('../config/db');

// ============================================================
// Helpers
// ============================================================

function parsearJSON(str, defecto) {
  try { return JSON.parse(str); } catch { return defecto; }
}

function calcularNivel(p, c) {
  const nr = p * c;
  let clasificacion;
  if (nr === 9) clasificacion = 'Crítico';
  else if (nr >= 6) clasificacion = 'Alto';
  else if (nr >= 3) clasificacion = 'Medio';
  else clasificacion = 'Bajo';
  return { nivel_riesgo: nr, clasificacion };
}

function formatearMatriz(row) {
  return {
    ...row,
    condiciones_especiales: parsearJSON(row.condiciones_especiales, []),
    recomendaciones: parsearJSON(row.recomendaciones, []),
    generado_por_ia: Boolean(row.generado_por_ia),
  };
}

function formatearPeligro(row) {
  return {
    ...row,
    considera_genero: Boolean(row.considera_genero),
    control_implementado: Boolean(row.control_implementado),
  };
}

// ============================================================
// Matrices
// ============================================================

function obtenerMatrices(req, res) {
  try {
    const rows = db.prepare(`
      SELECT m.*,
        COUNT(p.id) AS total_peligros,
        SUM(CASE WHEN p.clasificacion = 'Crítico' THEN 1 ELSE 0 END) AS criticos,
        SUM(CASE WHEN p.clasificacion = 'Alto'    THEN 1 ELSE 0 END) AS altos,
        SUM(CASE WHEN p.clasificacion = 'Medio'   THEN 1 ELSE 0 END) AS medios,
        SUM(CASE WHEN p.clasificacion = 'Bajo'    THEN 1 ELSE 0 END) AS bajos
      FROM matrices_iper m
      LEFT JOIN peligros_iper p ON p.matriz_id = m.id
      GROUP BY m.id
      ORDER BY m.created_at DESC
    `).all();
    res.json(rows.map(formatearMatriz));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

function obtenerMatriz(req, res) {
  try {
    const matriz = db.prepare('SELECT * FROM matrices_iper WHERE id = ?').get(req.params.id);
    if (!matriz) return res.status(404).json({ error: 'Matriz no encontrada' });

    const peligros = db.prepare(
      'SELECT * FROM peligros_iper WHERE matriz_id = ? ORDER BY id'
    ).all(req.params.id);

    res.json({
      ...formatearMatriz(matriz),
      peligros: peligros.map(formatearPeligro),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

function crearMatriz(req, res) {
  try {
    const {
      area, cargo, actividad,
      hombres = 0, mujeres = 0, embarazadas = 0,
      condiciones_especiales = [],
      generado_por_ia = false,
      estado = 'vigente',
      responsable = 'Daniel Galleguillos Cruz',
      alerta_calama = null,
      recomendaciones = [],
      peligros = [],
    } = req.body;

    const insertarMatriz = db.prepare(`
      INSERT INTO matrices_iper
        (area, cargo, actividad, hombres, mujeres, embarazadas,
         condiciones_especiales, generado_por_ia, estado, responsable,
         alerta_calama, recomendaciones)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const insertarPeligro = db.prepare(`
      INSERT INTO peligros_iper
        (matriz_id, tipo_peligro, fuente_peligro, riesgo_asociado, personas_expuestas,
         considera_genero, nota_genero,
         probabilidad, probabilidad_label, consecuencia, consecuencia_label,
         nivel_riesgo, clasificacion,
         controles_existentes, jerarquia_eliminar, jerarquia_sustituir,
         jerarquia_ingenieria, jerarquia_administrativo, jerarquia_epp,
         normativa, plazo_implementacion, responsable_sugerido)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const transaccion = db.transaction(() => {
      const info = insertarMatriz.run(
        area, cargo, actividad,
        hombres, mujeres, embarazadas,
        JSON.stringify(condiciones_especiales),
        generado_por_ia ? 1 : 0,
        estado, responsable, alerta_calama,
        JSON.stringify(recomendaciones),
      );
      const matrizId = info.lastInsertRowid;

      for (const p of peligros) {
        const { nivel_riesgo, clasificacion } = calcularNivel(
          p.probabilidad || 1, p.consecuencia || 1
        );
        insertarPeligro.run(
          matrizId,
          p.tipo_peligro, p.fuente_peligro, p.riesgo_asociado, p.personas_expuestas,
          p.considera_genero ? 1 : 0, p.nota_genero || null,
          p.probabilidad || 1, p.probabilidad_label || 'Baja',
          p.consecuencia || 1, p.consecuencia_label || 'Leve',
          nivel_riesgo, clasificacion,
          p.controles_existentes || '',
          p.jerarquia_eliminar || null, p.jerarquia_sustituir || null,
          p.jerarquia_ingenieria || null,
          p.jerarquia_administrativo || '', p.jerarquia_epp || '',
          p.normativa || '', p.plazo_implementacion || '30 días',
          p.responsable_sugerido || 'Supervisor de área',
        );
      }
      return matrizId;
    });

    const matrizId = transaccion();
    const nuevaMatriz = db.prepare('SELECT * FROM matrices_iper WHERE id = ?').get(matrizId);
    const nuevasPeligros = db.prepare('SELECT * FROM peligros_iper WHERE matriz_id = ? ORDER BY id').all(matrizId);

    res.status(201).json({
      ...formatearMatriz(nuevaMatriz),
      peligros: nuevasPeligros.map(formatearPeligro),
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

function actualizarMatriz(req, res) {
  try {
    const {
      area, cargo, actividad,
      hombres, mujeres, embarazadas,
      condiciones_especiales,
      estado, responsable, alerta_calama, recomendaciones,
    } = req.body;

    db.prepare(`
      UPDATE matrices_iper SET
        area = ?, cargo = ?, actividad = ?,
        hombres = ?, mujeres = ?, embarazadas = ?,
        condiciones_especiales = ?,
        estado = ?, responsable = ?,
        alerta_calama = ?, recomendaciones = ?,
        updated_at = datetime('now', 'localtime')
      WHERE id = ?
    `).run(
      area, cargo, actividad,
      hombres, mujeres, embarazadas,
      JSON.stringify(condiciones_especiales || []),
      estado, responsable,
      alerta_calama || null,
      JSON.stringify(recomendaciones || []),
      req.params.id,
    );

    const actualizada = db.prepare('SELECT * FROM matrices_iper WHERE id = ?').get(req.params.id);
    res.json(formatearMatriz(actualizada));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

function eliminarMatriz(req, res) {
  try {
    db.prepare('DELETE FROM matrices_iper WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// Peligros individuales
// ============================================================

function actualizarPeligro(req, res) {
  try {
    const { probabilidad, consecuencia, ...resto } = req.body;
    const { nivel_riesgo, clasificacion } = calcularNivel(probabilidad, consecuencia);

    db.prepare(`
      UPDATE peligros_iper SET
        tipo_peligro = ?, fuente_peligro = ?, riesgo_asociado = ?,
        personas_expuestas = ?, considera_genero = ?, nota_genero = ?,
        probabilidad = ?, probabilidad_label = ?,
        consecuencia = ?, consecuencia_label = ?,
        nivel_riesgo = ?, clasificacion = ?,
        controles_existentes = ?,
        jerarquia_eliminar = ?, jerarquia_sustituir = ?,
        jerarquia_ingenieria = ?, jerarquia_administrativo = ?, jerarquia_epp = ?,
        normativa = ?, plazo_implementacion = ?, responsable_sugerido = ?,
        control_implementado = ?, fecha_implementacion = ?
      WHERE id = ?
    `).run(
      resto.tipo_peligro, resto.fuente_peligro, resto.riesgo_asociado,
      resto.personas_expuestas,
      resto.considera_genero ? 1 : 0, resto.nota_genero || null,
      probabilidad, resto.probabilidad_label,
      consecuencia, resto.consecuencia_label,
      nivel_riesgo, clasificacion,
      resto.controles_existentes || '',
      resto.jerarquia_eliminar || null, resto.jerarquia_sustituir || null,
      resto.jerarquia_ingenieria || null,
      resto.jerarquia_administrativo || '', resto.jerarquia_epp || '',
      resto.normativa || '', resto.plazo_implementacion || '30 días',
      resto.responsable_sugerido || 'Supervisor de área',
      resto.control_implementado ? 1 : 0,
      resto.fecha_implementacion || null,
      req.params.id,
    );

    const actualizado = db.prepare('SELECT * FROM peligros_iper WHERE id = ?').get(req.params.id);
    res.json(formatearPeligro(actualizado));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

function obtenerPeligrosCriticos(req, res) {
  try {
    const rows = db.prepare(`
      SELECT p.*, m.area, m.cargo, m.actividad
      FROM peligros_iper p
      JOIN matrices_iper m ON m.id = p.matriz_id
      WHERE p.clasificacion IN ('Crítico', 'Alto')
        AND p.control_implementado = 0
      ORDER BY p.nivel_riesgo DESC, p.created_at ASC
      LIMIT 20
    `).all();
    res.json(rows.map(formatearPeligro));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// Dashboard
// ============================================================

function obtenerResumenDashboard(req, res) {
  try {
    const totales = db.prepare(`
      SELECT
        COUNT(*) AS total_matrices,
        SUM(hombres + mujeres) AS total_trabajadores,
        (SELECT COUNT(*) FROM peligros_iper) AS total_peligros,
        (SELECT COUNT(*) FROM peligros_iper WHERE clasificacion = 'Crítico') AS total_criticos,
        (SELECT COUNT(*) FROM peligros_iper WHERE clasificacion = 'Alto') AS total_altos,
        (SELECT COUNT(*) FROM peligros_iper WHERE clasificacion = 'Medio') AS total_medios,
        (SELECT COUNT(*) FROM peligros_iper WHERE clasificacion = 'Bajo') AS total_bajos,
        (SELECT COUNT(*) FROM peligros_iper WHERE control_implementado = 0 AND clasificacion IN ('Crítico','Alto')) AS pendientes_criticos
      FROM matrices_iper
    `).get();

    // Datos para mapa de calor (P vs C — cuántos peligros en cada celda)
    const mapaCalor = db.prepare(`
      SELECT probabilidad, consecuencia, COUNT(*) AS cantidad
      FROM peligros_iper
      GROUP BY probabilidad, consecuencia
    `).all();

    // Peligros por área (top 8)
    const porArea = db.prepare(`
      SELECT m.area,
        COUNT(p.id) AS total,
        SUM(CASE WHEN p.clasificacion = 'Crítico' THEN 1 ELSE 0 END) AS criticos,
        SUM(CASE WHEN p.clasificacion = 'Alto'    THEN 1 ELSE 0 END) AS altos
      FROM peligros_iper p
      JOIN matrices_iper m ON m.id = p.matriz_id
      GROUP BY m.area
      ORDER BY criticos DESC, altos DESC
      LIMIT 8
    `).all();

    // Top 5 riesgos más frecuentes
    const topRiesgos = db.prepare(`
      SELECT riesgo_asociado, COUNT(*) AS frecuencia, MAX(nivel_riesgo) AS nivel_max,
        MAX(clasificacion) AS clasificacion_max
      FROM peligros_iper
      GROUP BY riesgo_asociado
      ORDER BY frecuencia DESC
      LIMIT 5
    `).all();

    // Pendientes críticos para tabla
    const pendientesCriticos = db.prepare(`
      SELECT p.id, p.riesgo_asociado, p.clasificacion, p.plazo_implementacion,
        p.responsable_sugerido, m.area, m.cargo
      FROM peligros_iper p
      JOIN matrices_iper m ON m.id = p.matriz_id
      WHERE p.control_implementado = 0 AND p.clasificacion IN ('Crítico','Alto')
      ORDER BY p.nivel_riesgo DESC
      LIMIT 10
    `).all();

    res.json({ totales, mapaCalor, porArea, topRiesgos, pendientesCriticos });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// ============================================================
// Generación con IA (proxy Anthropic — API key solo en backend)
// ============================================================

async function generarConIA(req, res) {
  try {
    const {
      area, cargo, actividad,
      hombres = 0, mujeres = 0, embarazadas = 0,
      condiciones_especiales = [],
      normativas_aplicables = [],
    } = req.body;

    if (!area || !cargo || !actividad) {
      return res.status(400).json({ error: 'area, cargo y actividad son obligatorios' });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'ANTHROPIC_API_KEY no configurada en el servidor' });
    }

    const dotacion = `${hombres} hombres, ${mujeres} mujeres${embarazadas > 0 ? `, ${embarazadas} embarazadas` : ''}`;

    const prompt = `Eres un experto en prevención de riesgos laborales chileno, especialista en DS N°44 de 2023 y Ley 16.744.

Genera una Matriz IPER (Identificación de Peligros y Evaluación de Riesgos) realista y detallada para:
- Área: ${area}
- Cargo: ${cargo}
- Actividad principal: ${actividad}
- Dotación: ${dotacion}
- Condiciones especiales: ${condiciones_especiales.length > 0 ? condiciones_especiales.join(', ') : 'ninguna'}
- Normativas aplicables: ${normativas_aplicables.length > 0 ? normativas_aplicables.join(', ') : 'DS N°44, Ley 16.744, DS 594'}

CONTEXTO: Empresa Retail Calama, Chile (zona desértica, UV extremo 12+, altitud 2.260 msnm).
Si el trabajo es en exterior, incluir OBLIGATORIAMENTE un peligro de radiación UV con clasificación Crítico.
El DS N°44 exige perspectiva de género: si hay mujeres o embarazadas, incluir al menos 1 peligro con considera_genero=true y nota_genero explicando el enfoque diferenciado.

Genera entre 5 y 9 peligros representativos y realistas para el puesto.

ESCALA DE EVALUACIÓN:
- Probabilidad: 1=Baja, 2=Media, 3=Alta
- Consecuencia: 1=Leve, 2=Grave, 3=Fatal
- Nivel de riesgo NR = P × C → Bajo(1-2), Medio(3-4), Alto(6), Crítico(9)

Para cada peligro, usa la jerarquía de controles DS N°44:
1. jerarquia_eliminar: eliminar la fuente (si aplica)
2. jerarquia_sustituir: sustituir por algo menos peligroso (si aplica)
3. jerarquia_ingenieria: controles de ingeniería (si aplica)
4. jerarquia_administrativo: procedimientos, capacitación (SIEMPRE incluir)
5. jerarquia_epp: EPP como último recurso (SIEMPRE incluir)

Responde ÚNICAMENTE con un JSON válido con esta estructura exacta:
{
  "alerta_calama": "texto de alerta si aplica trabajo exterior o UV extremo, null si no aplica",
  "recomendaciones": ["recomendación 1", "recomendación 2", "recomendación 3"],
  "peligros": [
    {
      "tipo_peligro": "Mecánico|Biomecánico|Físico|Químico|Psicosocial|Eléctrico|Locativo|Biológico",
      "fuente_peligro": "descripción específica de la fuente",
      "riesgo_asociado": "consecuencia directa para la persona",
      "personas_expuestas": "quiénes y cuántas personas",
      "considera_genero": true|false,
      "nota_genero": "nota DS N°44 perspectiva de género o null",
      "probabilidad": 1|2|3,
      "probabilidad_label": "Baja|Media|Alta",
      "consecuencia": 1|2|3,
      "consecuencia_label": "Leve|Grave|Fatal",
      "controles_existentes": "qué controles hay actualmente",
      "jerarquia_eliminar": "control de eliminación o null",
      "jerarquia_sustituir": "control de sustitución o null",
      "jerarquia_ingenieria": "control de ingeniería o null",
      "jerarquia_administrativo": "procedimientos y capacitación",
      "jerarquia_epp": "EPP requerido",
      "normativa": "normativa aplicable",
      "plazo_implementacion": "Inmediato|7 días|30 días|90 días",
      "responsable_sugerido": "cargo responsable"
    }
  ]
}

NO incluyas explicaciones ni markdown. Solo el JSON.`;

    const respuestaIA = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 4096,
        messages: [{ role: 'user', content: prompt }],
      }),
    });

    if (!respuestaIA.ok) {
      const errorTexto = await respuestaIA.text();
      return res.status(502).json({ error: `Error de API Anthropic: ${respuestaIA.status}`, detalle: errorTexto });
    }

    const datosIA = await respuestaIA.json();
    const textoRespuesta = datosIA.content?.[0]?.text;

    if (!textoRespuesta) {
      return res.status(502).json({ error: 'Respuesta vacía de Claude' });
    }

    // Extraer JSON (puede venir con texto extra si el modelo no obedeció)
    const matchJSON = textoRespuesta.match(/\{[\s\S]*\}/);
    if (!matchJSON) {
      return res.status(502).json({ error: 'No se encontró JSON en la respuesta de Claude', respuesta_raw: textoRespuesta });
    }

    const resultado = JSON.parse(matchJSON[0]);

    // Calcular nivel_riesgo y clasificacion para cada peligro
    const peligrosConNivel = (resultado.peligros || []).map((p) => {
      const { nivel_riesgo, clasificacion } = calcularNivel(p.probabilidad, p.consecuencia);
      return { ...p, nivel_riesgo, clasificacion };
    });

    res.json({
      area, cargo, actividad,
      hombres, mujeres, embarazadas,
      condiciones_especiales,
      alerta_calama: resultado.alerta_calama || null,
      recomendaciones: resultado.recomendaciones || [],
      peligros: peligrosConNivel,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  obtenerMatrices,
  obtenerMatriz,
  crearMatriz,
  actualizarMatriz,
  eliminarMatriz,
  actualizarPeligro,
  obtenerPeligrosCriticos,
  obtenerResumenDashboard,
  generarConIA,
};
