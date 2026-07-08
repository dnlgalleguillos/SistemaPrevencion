const express = require('express');
const { actualizarPeligro, obtenerPeligrosCriticos } = require('../controladores/matrizIperController');

const router = express.Router();

router.get('/criticos', obtenerPeligrosCriticos);
router.put('/:id', actualizarPeligro);

module.exports = router;
