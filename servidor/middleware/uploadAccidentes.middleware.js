// ============================================================
// Middleware de subida de fotografías para Accidentes (Multer)
// Independiente del middleware de hallazgos: hasta 4 fotos por evento
// ============================================================
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const CARPETA_ACCIDENTES = path.join(__dirname, '..', 'uploads', 'accidentes');
if (!fs.existsSync(CARPETA_ACCIDENTES)) {
  fs.mkdirSync(CARPETA_ACCIDENTES, { recursive: true });
}

const almacenamiento = multer.diskStorage({
  destination: (req, file, cb) => cb(null, CARPETA_ACCIDENTES),
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname) || '.jpg';
    const nombreUnico = `accidente_${Date.now()}_${Math.round(Math.random() * 1e6)}${extension}`;
    cb(null, nombreUnico);
  },
});

function filtroDeArchivo(req, file, cb) {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Solo se permiten archivos de imagen.'));
  }
}

const subirFotosAccidente = multer({
  storage: almacenamiento,
  fileFilter: filtroDeArchivo,
  limits: { fileSize: 8 * 1024 * 1024, files: 4 },
});

module.exports = { subirFotosAccidente };
