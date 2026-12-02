-- Execute uma vez no banco Bellemi para habilitar a recuperação de senha.
CREATE TABLE IF NOT EXISTS recuperacao_senha (
    cpf_pessoa VARCHAR(11) PRIMARY KEY REFERENCES PESSOA(cpf_pessoa) ON DELETE CASCADE,
    codigo_hash CHAR(64) NOT NULL,
    sal CHAR(32) NOT NULL,
    expira_em TIMESTAMPTZ NOT NULL,
    solicitado_em TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    tentativas SMALLINT NOT NULL DEFAULT 0 CHECK (tentativas BETWEEN 0 AND 5)
);
