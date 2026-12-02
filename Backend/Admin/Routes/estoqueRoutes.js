const express = require('express');
const { exigirAdmin } = require('../../Login/loginController');
const estoqueController = require('../Controller/estoqueController');
const router = express.Router();
router.use(exigirAdmin);
router.get('/', estoqueController.listar);
router.get('/movimentacoes', estoqueController.listarMovimentacoes);
router.post('/movimentacoes', estoqueController.registrarMovimentacao);
module.exports = router;
