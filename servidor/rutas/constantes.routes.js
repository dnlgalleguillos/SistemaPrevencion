// ============================================================
// Rutas: Constantes del dominio (sectores, tipos, niveles, normativas)
// Permiten que el frontend construya sus listas desplegables
// sin duplicar manualmente estos valores
// ============================================================
const express = require('express');
const router = express.Router();
const constantes = require('../config/constantes');

router.get('/', (req, res) => res.json(constantes));

module.exports = router;
