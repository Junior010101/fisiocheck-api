CREATE TABLE IF NOT EXISTS exame_motilidade (
    id INTEGER PRIMARY KEY AUTO_INCREMENT NOT NULL,
    id_triagem INTEGER NOT NULL,
    id_miotomo INTEGER NOT NULL,
    registrado_em DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    escala VARCHAR(50) NOT NULL,
    regiao VARCHAR(100) NOT NULL,
    observacao TEXT,
    FOREIGN KEY (id_triagem) REFERENCES triagem(id),
    FOREIGN KEY (id_miotomo) REFERENCES miotomos(id)
);