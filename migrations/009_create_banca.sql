CREATE TABLE IF NOT EXISTS banca (
    id INTEGER PRIMARY KEY AUTO_INCREMENT NOT NULL,
    id_professor INTEGER NOT NULL,
    id_triagem INTEGER NOT NULL,
    nota DECIMAL(4,2) NOT NULL,
    avaliado_em DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    UNIQUE (id_professor, id_triagem),
    FOREIGN KEY (id_professor) REFERENCES professor(id),
    FOREIGN KEY (id_triagem) REFERENCES triagem(id)
);