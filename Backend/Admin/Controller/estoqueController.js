const pool = require('../../db');

function erroHttp(status, mensagem) {
    const erro = new Error(mensagem);
    erro.status = status;
    return erro;
}

function responderErro(res, erro, mensagem) {
    if (erro.status) return res.status(erro.status).json({ erro: erro.message });
    console.error(mensagem, erro);
    return res.status(500).json({ erro: mensagem });
}

async function listar(req, res) {
    try {
        const { rows } = await pool.query(`
            SELECT p.id_produto AS id, p.nome_prod AS nome, p.quant_estoque AS estoque,
                   c.nome_categoria AS categoria
            FROM produto p JOIN categoria c ON c.id_categoria = p.id_categoria
            ORDER BY p.nome_prod`);
        res.json(rows.map(item => ({ ...item, id: Number(item.id), estoque: Number(item.estoque) })));
    } catch (erro) { responderErro(res, erro, 'Não foi possível carregar o estoque.'); }
}

async function listarMovimentacoes(req, res) {
    try {
        const { rows } = await pool.query(`
            SELECT m.id_movimentacao AS id, p.nome_prod AS produto, m.tipo, m.quantidade,
                   m.data_movimentacao AS data, m.responsavel, m.observacao
            FROM movimentacao_estoque m JOIN produto p ON p.id_produto = m.id_produto
            ORDER BY m.data_movimentacao DESC, m.id_movimentacao DESC LIMIT 100`);
        res.json(rows.map(item => ({ ...item, id: Number(item.id), quantidade: Number(item.quantidade) })));
    } catch (erro) { responderErro(res, erro, 'Não foi possível carregar o histórico. Confira se a tabela MOVIMENTACAO_ESTOQUE foi criada.'); }
}

async function registrarMovimentacao(req, res) {
    const id = Number(req.body?.produtoId);
    const quantidade = Number(req.body?.quantidade);
    const tipo = req.body?.tipo;
    const observacao = typeof req.body?.observacao === 'string' ? req.body.observacao.trim() : '';
    if (!Number.isSafeInteger(id) || id < 1 || !Number.isSafeInteger(quantidade) || quantidade < 1 || quantidade > 2147483647 || !['entrada', 'saida'].includes(tipo)) {
        return res.status(400).json({ erro: 'Informe produto, tipo e quantidade válidos.' });
    }
    if (observacao.length > 250) return res.status(400).json({ erro: 'A observação deve ter até 250 caracteres.' });
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const encontrado = await client.query('SELECT quant_estoque FROM produto WHERE id_produto = $1 FOR UPDATE', [id]);
        if (!encontrado.rowCount) throw erroHttp(404, 'Produto não encontrado.');
        const atual = Number(encontrado.rows[0].quant_estoque);
        if (tipo === 'saida' && quantidade > atual) throw erroHttp(400, 'A quantidade da saída é maior que o estoque disponível.');
        const novoEstoque = tipo === 'entrada' ? atual + quantidade : atual - quantidade;
        if (novoEstoque > 2147483647) throw erroHttp(400, 'A quantidade ultrapassa o limite permitido.');
        await client.query('UPDATE produto SET quant_estoque = $2 WHERE id_produto = $1', [id, novoEstoque]);
        await client.query(`INSERT INTO movimentacao_estoque (id_produto, tipo, quantidade, responsavel, observacao)
                            VALUES ($1, $2, $3, $4, $5)`, [id, tipo, quantidade, req.usuario?.nome || 'Administrador', observacao || null]);
        await client.query('COMMIT');
        return res.status(201).json({ mensagem: 'Movimentação registrada.', estoque: novoEstoque });
    } catch (erro) {
        await client.query('ROLLBACK').catch(() => {});
        return responderErro(res, erro, 'Não foi possível registrar a movimentação. Confira se a tabela MOVIMENTACAO_ESTOQUE foi criada.');
    } finally { client.release(); }
}

module.exports = { listar, listarMovimentacoes, registrarMovimentacao };
