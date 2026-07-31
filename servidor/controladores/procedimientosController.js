const path = require('path');
const fs = require('fs');
const { db } = require('../config/db');

// ============================================================
// Carpetas
// ============================================================

function obtenerCarpetas(req, res) {
  const carpetas = db.prepare('SELECT * FROM procedimientos_carpetas ORDER BY numero').all();
  res.json(carpetas);
}

function crearCarpeta(req, res) {
  const { nombre, color } = req.body;
  if (!nombre || !color) return res.status(400).json({ error: 'Falta nombre o color de la carpeta' });

  const { maximo } = db.prepare('SELECT COALESCE(MAX(numero), 0) AS maximo FROM procedimientos_carpetas').get();
  const result = db.prepare(
    'INSERT INTO procedimientos_carpetas (numero, nombre, color) VALUES (?, ?, ?)'
  ).run(maximo + 1, nombre, color);

  res.status(201).json({ id: result.lastInsertRowid, numero: maximo + 1, nombre, color });
}

function eliminarCarpeta(req, res) {
  const { id } = req.params;

  const archivos = db.prepare(`
    SELECT pa.* FROM procedimientos_archivos pa
    JOIN procedimientos p ON p.id = pa.procedimiento_id
    WHERE p.carpeta_id = ?
  `).all(id);

  archivos.forEach((archivo) => {
    const rutaFisica = path.join(__dirname, '..', 'uploads', 'procedimientos', archivo.nombre_guardado);
    if (fs.existsSync(rutaFisica)) fs.unlinkSync(rutaFisica);
  });

  db.prepare('DELETE FROM procedimientos_carpetas WHERE id = ?').run(id);
  res.json({ ok: true });
}

// ============================================================
// Procedimientos
// ============================================================

function obtenerProcedimientos(req, res) {
  const { carpeta_id } = req.query;
  const base = `
    SELECT p.*,
           pa.id         AS archivo_id,
           pa.nombre_original,
           pa.url        AS archivo_url,
           pa.tamaño_bytes,
           pa.tipo_mime,
           pa.version    AS archivo_version,
           pa.fecha_vigencia AS fecha_vigencia_archivo,
           pa.created_at AS archivo_created_at
    FROM procedimientos p
    LEFT JOIN procedimientos_archivos pa ON pa.procedimiento_id = p.id AND pa.es_actual = 1
  `;
  const procedimientos = carpeta_id
    ? db.prepare(base + ' WHERE p.carpeta_id = ? ORDER BY p.id').all(Number(carpeta_id))
    : db.prepare(base + ' ORDER BY p.carpeta_id, p.id').all();
  res.json(procedimientos);
}

function crearProcedimiento(req, res) {
  const { carpeta_id, nombre, contenido_ia, generado_por_ia } = req.body;
  if (!carpeta_id || !nombre) return res.status(400).json({ error: 'Falta carpeta_id o nombre del procedimiento' });

  const result = db.prepare(`
    INSERT INTO procedimientos (carpeta_id, nombre, contenido_ia, generado_por_ia)
    VALUES (?, ?, ?, ?)
  `).run(
    carpeta_id,
    nombre,
    contenido_ia ? JSON.stringify(contenido_ia) : null,
    generado_por_ia ? 1 : 0,
  );

  res.status(201).json({ id: result.lastInsertRowid, carpeta_id: Number(carpeta_id), nombre, disponible: 0 });
}

function actualizarProcedimiento(req, res) {
  const { id } = req.params;
  const { disponible, fecha_version, url_referencia, observaciones } = req.body;
  db.prepare(`
    UPDATE procedimientos
    SET disponible = ?,
        fecha_version = ?,
        url_referencia = ?,
        observaciones = ?,
        updated_at = datetime('now', 'localtime')
    WHERE id = ?
  `).run(
    disponible ? 1 : 0,
    fecha_version ?? null,
    url_referencia ?? null,
    observaciones ?? null,
    id,
  );
  res.json({ ok: true });
}

function eliminarProcedimiento(req, res) {
  const { id } = req.params;

  const archivos = db.prepare('SELECT * FROM procedimientos_archivos WHERE procedimiento_id = ?').all(id);
  archivos.forEach((archivo) => {
    const rutaFisica = path.join(__dirname, '..', 'uploads', 'procedimientos', archivo.nombre_guardado);
    if (fs.existsSync(rutaFisica)) fs.unlinkSync(rutaFisica);
  });

  db.prepare('DELETE FROM procedimientos WHERE id = ?').run(id);
  res.json({ ok: true });
}

function obtenerResumenProcedimientos(req, res) {
  const carpetas = db.prepare('SELECT * FROM procedimientos_carpetas ORDER BY numero').all();
  const resumen = carpetas.map((c) => {
    const { total } = db.prepare('SELECT COUNT(*) AS total FROM procedimientos WHERE carpeta_id = ?').get(c.id);
    const { disponibles } = db.prepare(
      'SELECT COUNT(*) AS disponibles FROM procedimientos WHERE carpeta_id = ? AND disponible = 1'
    ).get(c.id);
    return { ...c, total, disponibles, porcentaje: total > 0 ? Math.round((disponibles / total) * 100) : 0 };
  });
  res.json(resumen);
}

// ============================================================
// Archivos (versionados)
// ============================================================

function subirArchivoProcedimiento(req, res) {
  if (!req.file) return res.status(400).json({ error: 'No se recibió archivo' });

  const { id } = req.params;
  const { version, fecha_vigencia, observaciones } = req.body;
  const url = `/uploads/procedimientos/${req.file.filename}`;

  db.prepare("UPDATE procedimientos_archivos SET es_actual = 0 WHERE procedimiento_id = ?").run(id);

  const result = db.prepare(`
    INSERT INTO procedimientos_archivos
      (procedimiento_id, nombre_original, nombre_guardado, url, tamaño_bytes, tipo_mime, version, fecha_vigencia, observaciones, es_actual)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
  `).run(
    id,
    req.file.originalname,
    req.file.filename,
    url,
    req.file.size,
    req.file.mimetype,
    version || null,
    fecha_vigencia || null,
    observaciones || null,
  );

  db.prepare(`
    UPDATE procedimientos
    SET disponible = 1,
        updated_at = datetime('now', 'localtime')
    WHERE id = ? AND disponible = 0
  `).run(id);

  res.status(201).json({
    id: result.lastInsertRowid,
    url,
    nombre_original: req.file.originalname,
    tamaño_bytes: req.file.size,
    tipo_mime: req.file.mimetype,
    version: version || null,
    fecha_vigencia: fecha_vigencia || null,
  });
}

function eliminarArchivoProcedimiento(req, res) {
  const { id, archivoId } = req.params;
  const archivo = db.prepare('SELECT * FROM procedimientos_archivos WHERE id = ? AND procedimiento_id = ?').get(archivoId, id);
  if (!archivo) return res.status(404).json({ error: 'Archivo no encontrado' });

  const rutaFisica = path.join(__dirname, '..', 'uploads', 'procedimientos', archivo.nombre_guardado);
  if (fs.existsSync(rutaFisica)) fs.unlinkSync(rutaFisica);

  db.prepare('DELETE FROM procedimientos_archivos WHERE id = ?').run(archivoId);

  if (archivo.es_actual) {
    const siguiente = db.prepare(
      'SELECT id FROM procedimientos_archivos WHERE procedimiento_id = ? ORDER BY created_at DESC LIMIT 1'
    ).get(id);
    if (siguiente) db.prepare('UPDATE procedimientos_archivos SET es_actual = 1 WHERE id = ?').run(siguiente.id);
  }

  res.json({ ok: true });
}

function obtenerHistorialProcedimiento(req, res) {
  const { id } = req.params;
  const historial = db.prepare(
    'SELECT * FROM procedimientos_archivos WHERE procedimiento_id = ? ORDER BY created_at DESC'
  ).all(id);
  res.json(historial);
}

// ============================================================
// Generación con IA (proxy Anthropic — API key solo en backend)
// ============================================================

async function generarProcedimientoIA(req, res) {
  try {
    const {
      area, tarea,
      riesgos_asociados = [],
      epp_conocido = [],
      normativas_aplicables = [],
    } = req.body;

    if (!area || !tarea) {
      return res.status(400).json({ error: 'area y tarea son obligatorios' });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'ANTHROPIC_API_KEY no configurada en el servidor' });
    }

    const prompt = `Eres un experto en prevención de riesgos laborales chileno, especialista en DS N°44 de 2023 y Ley 16.744.

Redacta un Procedimiento de Trabajo Seguro (PTS) realista y detallado para:
- Área / sección: ${area}
- Tarea o actividad: ${tarea}
- Riesgos principales identificados: ${riesgos_asociados.length > 0 ? riesgos_asociados.join(', ') : 'a determinar según la tarea'}
- EPP conocido de antemano: ${epp_conocido.length > 0 ? epp_conocido.join(', ') : 'a determinar según la tarea'}
- Normativa aplicable: ${normativas_aplicables.length > 0 ? normativas_aplicables.join(', ') : 'DS N°44, Ley 16.744, DS 594'}

CONTEXTO: Empresa Retail Calama, Chile (zona desértica, UV extremo 12+, altitud 2.260 msnm).
Si la tarea es en exterior, considera el riesgo de radiación UV en el procedimiento.

Genera entre 5 y 12 pasos concretos y ordenados, cada uno con una descripción clara de la
acción y, cuando corresponda, el punto crítico de seguridad a verificar en ese paso.

Responde ÚNICAMENTE con un JSON válido con esta estructura exacta:
{
  "nombre_sugerido": "nombre corto del procedimiento, ej: PTS Trabajo en altura con arnés",
  "objetivo": "objetivo del procedimiento en 1-2 frases",
  "alcance": "a quiénes y qué actividades aplica",
  "riesgos_asociados": ["riesgo 1", "riesgo 2"],
  "materiales_epp": ["EPP o material requerido 1", "EPP o material requerido 2"],
  "pasos": [
    { "numero": 1, "descripcion": "acción a realizar", "punto_critico": "verificación de seguridad o null" }
  ],
  "referencias_normativas": ["normativa 1", "normativa 2"]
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

    const matchJSON = textoRespuesta.match(/\{[\s\S]*\}/);
    if (!matchJSON) {
      return res.status(502).json({ error: 'No se encontró JSON en la respuesta de Claude', respuesta_raw: textoRespuesta });
    }

    const resultado = JSON.parse(matchJSON[0]);

    res.json({
      area, tarea,
      riesgos_asociados_solicitados: riesgos_asociados,
      normativas_aplicables,
      ...resultado,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = {
  obtenerCarpetas,
  crearCarpeta,
  eliminarCarpeta,
  obtenerProcedimientos,
  crearProcedimiento,
  actualizarProcedimiento,
  eliminarProcedimiento,
  obtenerResumenProcedimientos,
  subirArchivoProcedimiento,
  eliminarArchivoProcedimiento,
  obtenerHistorialProcedimiento,
  generarProcedimientoIA,
};
