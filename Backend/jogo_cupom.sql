CREATE TABLE IF NOT EXISTS jogo_cupom (
    cpf_pessoa VARCHAR(11) PRIMARY KEY REFERENCES pessoa(cpf_pessoa) ON DELETE CASCADE,
    ultima_jogada TIMESTAMPTZ NOT NULL,
    premio_resgatado BOOLEAN NOT NULL DEFAULT FALSE
);

ALTER TABLE jogo_cupom
    DROP CONSTRAINT IF EXISTS jogo_cupom_cpf_pessoa_fkey;

ALTER TABLE jogo_cupom
    ADD CONSTRAINT jogo_cupom_cpf_pessoa_fkey
    FOREIGN KEY (cpf_pessoa) REFERENCES pessoa(cpf_pessoa) ON DELETE CASCADE;
