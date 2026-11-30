CREATE TABLE IF NOT EXISTS triagem (
    id INTEGER PRIMARY KEY AUTO_INCREMENT NOT NULL,
    id_aluno INTEGER NOT NULL,
    id_paciente INTEGER NOT NULL,
    descricao TEXT,
    realizado_em DATETIME DEFAULT CURRENT_TIMESTAMP NOT NULL,
    tipo_dor VARCHAR(50) NOT NULL,
    evolucao VARCHAR(50),
    fonte_dor VARCHAR(50) NOT NULL,
    local VARCHAR(50) NOT NULL,
    intensidade VARCHAR(30) NOT NULL,
    frequencia VARCHAR(30) NOT NULL,
    duracao VARCHAR(50),
    FOREIGN KEY (id_aluno) REFERENCES aluno(id),
    FOREIGN KEY (id_paciente) REFERENCES paciente(id)
);