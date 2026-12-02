const pool = require('../../db');

function erroHttp(status, mensagem) {
    const erro = new Error(mensagem);
    erro.status = status;
    return erro;
}

function dataValida(valor, campo) {
    if (valor === undefined || valor === null || valor === '') return null;
    if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
        throw erroHttp(400, `Informe uma data válida para ${campo}.`);
    }
    const data = new Date(`${valor}T00:00:00.000Z`);
    if (Number.isNaN(data.getTime()) || data.toISOString().slice(0, 10) !== valor) {
        throw erroHttp(400, `Informe uma data válida para ${campo}.`);
    }
    return valor;
}

function responderErro(res, erro, mensagem) {
    if (erro.status) return res.status(erro.status).json({ erro: erro.message });
    console.error(mensagem, erro);
    return res.status(500).json({ erro: mensagem });
}

async function listar(req, res) {
    try {
        const { rows } = await pool.query(`
            SELECT id_cupom AS id, codigo, percentual_desconto,
                   ativo, TO_CHAR(data_inicio, 'YYYY-MM-DD') AS data_inicio,
                   TO_CHAR(data_fim, 'YYYY-MM-DD') AS data_fim,
                   CASE
                     WHEN NOT ativo THEN 'Inativo'
                     WHEN data_inicio > CURRENT_DATE THEN 'Programado'
                     WHEN data_fim IS NOT NULL AND data_fim < CURRENT_DATE THEN 'Expirado'
                     ELSE 'Ativo'
                   END AS situacao
            FROM cupom
            ORDER BY id_cupom DESC`);
        res.json(rows.map(cupom => ({
            ...cupom,
            id: Number(cupom.id),
            percentual_desconto: Number(cupom.percentual_desconto)
        })));
    } catch (erro) {
        responderErro(res, erro, 'Não foi possível carregar os cupons.');
    }
}

async function cadastrar(req, res) {
    const corpo = req.body && typeof req.body === 'object' ? req.body : {};
    const codigo = typeof corpo.codigo === 'string' ? corpo.codigo.trim().toUpperCase() : '';
    const percentual = typeof corpo.percentual === 'number'
        ? corpo.percentual
        : typeof corpo.percentual === 'string' && /^\d{1,3}(?:\.\d{1,2})?$/.test(corpo.percentual.trim())
            ? Number(corpo.percentual)
            : NaN;

    try {
        if (!/^[A-Z0-9_-]{3,40}$/.test(codigo)) {
            throw erroHttp(400, 'Use de 3 a 40 letras, números, hífen ou sublinhado no código.');
        }
        if (!Number.isFinite(percentual) || percentual <= 0 || percentual > 100) {
            throw erroHttp(400, 'O desconto deve ser maior que 0% e no máximo 100%.');
        }
        if (Math.abs(percentual * 100 - Math.round(percentual * 100)) > 1e-7) {
            throw erroHttp(400, 'O desconto pode ter até duas casas decimais.');
        }
        const dataInicio = dataValida(corpo.dataInicio, 'início');
        const dataFim = dataValida(corpo.dataFim, 'vencimento');
        if (!dataInicio) throw erroHttp(400, 'Informe uma data de início válida.');
        if (dataFim && dataInicio && dataFim < dataInicio) {
            throw erroHttp(400, 'O vencimento não pode ser anterior ao início.');
        }
        if (corpo.ativo !== undefined && typeof corpo.ativo !== 'boolean') {
            throw erroHttp(400, 'O estado do cupom é inválido.');
        }

        const { rows } = await pool.query(
            `INSERT INTO cupom (codigo, percentual_desconto, ativo, data_inicio, data_fim)
             VALUES ($1, $2, $3, $4::date, $5::date)
             RETURNING id_cupom AS id, codigo, percentual_desconto, ativo,
                       TO_CHAR(data_inicio, 'YYYY-MM-DD') AS data_inicio,
                       TO_CHAR(data_fim, 'YYYY-MM-DD') AS data_fim`,
            [codigo, percentual, corpo.ativo !== false, dataInicio, dataFim]
        );
        res.status(201).json({
            ...rows[0],
            id: Number(rows[0].id),
            percentual_desconto: Number(rows[0].percentual_desconto)
        });
    } catch (erro) {
        if (erro.code === '23505') {
            return res.status(409).json({ erro: 'Já existe um cupom com esse código.' });
        }
        responderErro(res, erro, 'Não foi possível cadastrar o cupom.');
    }
}

async function alterarAtivo(req, res) {
    const id = Number(req.params.id);
    const ativo = req.body?.ativo;
    if (!Number.isSafeInteger(id) || id <= 0 || typeof ativo !== 'boolean') {
        return res.status(400).json({ erro: 'Informe um cupom e um estado válidos.' });
    }
    try {
        const { rows } = await pool.query(
            `UPDATE cupom SET ativo = $2
             WHERE id_cupom = $1
             RETURNING id_cupom AS id, codigo, ativo`,
            [id, ativo]
        );
        if (!rows.length) return res.status(404).json({ erro: 'Cupom não encontrado.' });
        res.json({ ...rows[0], id: Number(rows[0].id) });
    } catch (erro) {
        responderErro(res, erro, 'Não foi possível atualizar o cupom.');
    }
}

module.exports = { listar, cadastrar, alterarAtivo };
