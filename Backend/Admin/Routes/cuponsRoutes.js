const express = require('express');
const { exigirAdmin } = require('../../Login/loginController');
const cupons = require('../Controller/cuponsController');

const router = express.Router();
router.use(exigirAdmin);
router.get('/', cupons.listar);
router.post('/', cupons.cadastrar);
router.patch('/:id/ativo', cupons.alterarAtivo);

module.exports = router;
