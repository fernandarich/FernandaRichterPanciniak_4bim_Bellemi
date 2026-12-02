    const express = require('express');
    const { exigirCliente } = require('../../Login/loginController');
    const {
        listarFretes,
        validarCupom,
        iniciarJogoCupom,
        sortearCupom,
        listarMeusCartoes,
        criarPedidoTeste,
        listarMeusPedidos,
        solicitarDevolucao,
        cancelarPedidoCliente
    } = require('../Controller/pedidosController');

    const router = express.Router();

    router.get('/fretes', listarFretes);
    router.post('/jogo/iniciar', exigirCliente, iniciarJogoCupom);
    router.post('/jogo/premio', exigirCliente, sortearCupom);
    router.post('/cupons/validar', exigirCliente, validarCupom);
    router.get('/cartoes', exigirCliente, listarMeusCartoes);
    router.get('/', exigirCliente, listarMeusPedidos);
    router.post('/', exigirCliente, criarPedidoTeste);
    router.post('/:id/devolucoes', exigirCliente, solicitarDevolucao);
    router.patch('/:id/cancelar', exigirCliente, cancelarPedidoCliente);

    module.exports = router;
