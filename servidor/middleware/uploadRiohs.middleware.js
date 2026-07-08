const multer = require('multer');
const path = require('path');
const fs = require('fs');

const TIPOS_PERMITIDOS = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
];

const almacenamiento = multer.diskStorage({
  destination: (req, file, cb) => {
    const esItem = req.originalUrl.includes('/riohs/');
    const subcarpeta = esItem ? 'items' : 'sst';
    const dir = path.join(__dirname, '..', 'uploads', 'riohs', subcarpeta);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/\s+/g, '_');
    cb(null, `${Date.now()}_${base}${ext}`);
  },
});

function filtroDocumentos(req, file, cb) {
  if (TIPOS_PERMITIDOS.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Solo se permiten archivos PDF, Word o Excel'));
  }
}

const subirDocumento = multer({
  storage: almacenamiento,
  fileFilter: filtroDocumentos,
  limits: { fileSize: 10 * 1024 * 1024 },
});

module.exports = { subirDocumento };
