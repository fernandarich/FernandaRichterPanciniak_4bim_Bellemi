CREATE TABLE IF NOT EXISTS cupom (
    id_cupom SERIAL PRIMARY KEY,
    codigo VARCHAR(40) NOT NULL UNIQUE,
    percentual_desconto NUMERIC(5,2) NOT NULL CHECK (percentual_desconto > 0 AND percentual_desconto <= 100),
    ativo BOOLEAN NOT NULL DEFAULT TRUE,
    data_inicio DATE NOT NULL DEFAULT CURRENT_DATE,
    data_fim DATE,
    CHECK (data_fim IS NULL OR data_fim >= data_inicio)
);

INSERT INTO cupom (codigo, percentual_desconto, ativo)
VALUES ('BELLEMI10', 10, TRUE)
ON CONFLICT (codigo) DO NOTHING;

ALTER TABLE pedido
    ADD COLUMN IF NOT EXISTS id_cupom INTEGER,
    ADD COLUMN IF NOT EXISTS valor_desconto NUMERIC(10,2) NOT NULL DEFAULT 0;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'pedido_id_cupom_fkey'
    ) THEN
        ALTER TABLE pedido
            ADD CONSTRAINT pedido_id_cupom_fkey
            FOREIGN KEY (id_cupom) REFERENCES cupom (id_cupom);
    END IF;
END $$;
