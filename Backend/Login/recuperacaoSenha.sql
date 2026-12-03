-- Execute uma vez no banco Bellemi para habilitar a pergunta de segurança.
ALTER TABLE PESSOA ADD COLUMN IF NOT EXISTS resposta_seguranca_hash CHAR(64);
ALTER TABLE PESSOA ADD COLUMN IF NOT EXISTS resposta_seguranca_sal CHAR(32);
ALTER TABLE PESSOA ADD COLUMN IF NOT EXISTS tentativas_recuperacao SMALLINT NOT NULL DEFAULT 0;
ALTER TABLE PESSOA ADD COLUMN IF NOT EXISTS bloqueio_recuperacao TIMESTAMPTZ;
