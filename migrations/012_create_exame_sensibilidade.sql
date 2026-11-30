CREATE TABLE IF NOT EXISTS exame_sensibilidade (
    id INTEGER PRIMARY KEY AUTO_INCREMENT NOT NULL,
    id_triagem INTEGER NOT NULL,
    id_dermatomo INTEGER NOT NULL,
    registrado_em DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    alteracao TEXT NOT NULL,
    regiao VARCHAR(100) NOT NULL,
    observacao TEXT,
    UNIQUE (id_triagem, id_dermatomo),
    FOREIGN KEY (id_triagem) REFERENCES triagem(id),
    FOREIGN KEY (id_dermatomo) REFERENCES dermatomos(id)
);