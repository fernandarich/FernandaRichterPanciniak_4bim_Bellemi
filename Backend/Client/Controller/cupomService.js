function erroCupom(mensagem) {
    const erro = new Error(mensagem);
    erro.status = 400;
    return erro;
}

function normalizarCodigoCupom(valor) {
    if (valor === undefined || valor === null || valor === '') return null;
    if (typeof valor !== 'string') throw erroCupom('O código do cupom é inválido.');
    const codigo = valor.trim().toUpperCase();
    if (!codigo) return null;
    if (codigo.length > 40 || !/^[A-Z0-9_-]+$/.test(codigo)) {
        throw erroCupom('O código do cupom é inválido.');
    }
    return codigo;
}

async function buscarCupomValido(db, valor) {
    const codigo = normalizarCodigoCupom(valor);
    if (!codigo) return null;
    const { rows } = await db.query(
        `SELECT id_cupom, codigo, percentual_desconto
         FROM cupom
         WHERE codigo = $1
           AND ativo = TRUE
           AND data_inicio <= CURRENT_DATE
           AND (data_fim IS NULL OR data_fim >= CURRENT_DATE)`,
        [codigo]
    );
    if (!rows.length) throw erroCupom('Esse cupom não existe ou não está mais válido.');
    return rows[0];
}

function calcularDescontoCentavos(subtotalCentavos, cupom) {
    if (!cupom) return 0;
    return Math.min(
        subtotalCentavos,
        Math.round(subtotalCentavos * Number(cupom.percentual_desconto) / 100)
    );
}

module.exports = { normalizarCodigoCupom, buscarCupomValido, calcularDescontoCentavos };
