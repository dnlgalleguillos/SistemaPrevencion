// ============================================================
// Middleware de subida de fotografías (Multer)
// Se usa tanto para fotos de hallazgos como para fotos de cierre
// ============================================================
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Crea una carpeta de destino dentro de /uploads si no existe
function crearCarpetaSiNoExiste(carpeta) {
  if (!fs.existsSync(carpeta)) {
    fs.mkdirSync(carpeta, { recursive: true });
  }
}

const CARPETA_HALLAZGOS = path.join(__dirname, '..', 'uploads', 'hallazgos');
const CARPETA_CIERRES = path.join(__dirname, '..', 'uploads', 'cierres');
crearCarpetaSiNoExiste(CARPETA_HALLAZGOS);
crearCarpetaSiNoExiste(CARPETA_CIERRES);

// El destino de la foto depende de la ruta donde se use el middleware
// (se usa originalUrl porque baseUrl solo contiene el punto de montaje del router)
function obtenerCarpetaDestino(req) {
  return req.originalUrl.includes('cerrar') ? CARPETA_CIERRES : CARPETA_HALLAZGOS;
}

const almacenamiento = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, obtenerCarpetaDestino(req));
  },
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname) || '.jpg';
    const nombreUnico = `foto_${Date.now()}_${Math.round(Math.random() * 1e6)}${extension}`;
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

const subirFoto = multer({
  storage: almacenamiento,
  fileFilter: filtroDeArchivo,
  limits: { fileSize: 8 * 1024 * 1024 }, // máximo 8MB por foto
});

module.exports = { subirFoto };
