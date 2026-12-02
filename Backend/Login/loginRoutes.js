const express = require('express');
const {
    login,
    solicitarCodigoSenha,
    redefinirSenha,
    selecionarPerfil,
    cadastrarCliente,
    consultarConta,
    atualizarConta,
    verificarSessao,
    exigirCliente,
    exigirTrocaSenha,
    trocarSenhaInicial,
    encerrarSessao
} = require('./loginController');

const router = express.Router();

router.post('/login', login);
router.post('/senha/solicitar-codigo', solicitarCodigoSenha);
router.post('/senha/redefinir', redefinirSenha);
router.post('/trocar-senha-inicial', exigirTrocaSenha, trocarSenhaInicial);
router.post('/selecionar-perfil', selecionarPerfil);
router.post('/clientes', cadastrarCliente);
router.get('/conta', exigirCliente, consultarConta);
router.put('/conta', exigirCliente, atualizarConta);
router.get('/sessao', verificarSessao);
router.delete('/sessao', encerrarSessao);

module.exports = router;
