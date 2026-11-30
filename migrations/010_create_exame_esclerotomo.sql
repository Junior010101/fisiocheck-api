CREATE TABLE IF NOT EXISTS exame_esclerotomo (
    id INTEGER PRIMARY KEY AUTO_INCREMENT NOT NULL,
    id_triagem INTEGER NOT NULL,
    id_esclerotomo INTEGER NOT NULL,
    registrado_em DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    regiao VARCHAR(100) NOT NULL,
    dor_referida VARCHAR(100) NOT NULL,
    observacao TEXT,
    FOREIGN KEY (id_triagem) REFERENCES triagem(id),
    FOREIGN KEY (id_esclerotomo) REFERENCES esclerotomos(id)
);