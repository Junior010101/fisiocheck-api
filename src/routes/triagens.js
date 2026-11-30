const express = require("express");
const router = express.Router();
const db = require("../config/database");
const { idValido, textoOuNull, tratarErro } = require("../utils/helpers");

// CADASTRAR TRIAGEM (aceita "padroes": ["..."] e salva em triagem_padrao)
router.post("/", async (req, res) => {
    let conexao;

    try {
        const corpo = req.body || {};

        const id_aluno = idValido(corpo.id_aluno);
        const id_paciente = idValido(corpo.id_paciente);
        const tipo_dor = textoOuNull(corpo.tipo_dor);
        const fonte_dor = textoOuNull(corpo.fonte_dor);
        const local = textoOuNull(corpo.local);
        const intensidade = textoOuNull(corpo.intensidade);
        const frequencia = textoOuNull(corpo.frequencia);
        const descricao = textoOuNull(corpo.descricao);
        const evolucao = textoOuNull(corpo.evolucao);
        const duracao = textoOuNull(corpo.duracao);

        if (!id_aluno || !id_paciente || !tipo_dor || !fonte_dor || !local || !intensidade || !frequencia) {
            return res.status(400).json({
                mensagem: "Preencha id_aluno, id_paciente, tipo_dor, fonte_dor, local, intensidade e frequencia."
            });
        }

        const limites = [
            [tipo_dor, 50, "tipo_dor"], [fonte_dor, 50, "fonte_dor"], [local, 50, "local"],
            [intensidade, 30, "intensidade"], [frequencia, 30, "frequencia"],
            [evolucao, 50, "evolucao"], [duracao, 50, "duracao"]
        ];
        for (const [valor, max, nome] of limites) {
            if (valor && valor.length > max) {
                return res.status(400).json({
                    mensagem: `O campo ${nome} aceita no máximo ${max} caracteres.`
                });
            }
        }

        const padroes = Array.isArray(corpo.padroes)
            ? corpo.padroes.map(textoOuNull).filter(Boolean)
            : [];

        if (padroes.some((p) => p.length > 100)) {
            return res.status(400).json({
                mensagem: "Cada padrão aceita no máximo 100 caracteres."
            });
        }

        conexao = await db.getConnection();
        await conexao.beginTransaction();

        const [resultado] = await conexao.execute(
            `INSERT INTO triagem (
                id_aluno, id_paciente, descricao, tipo_dor, evolucao,
                fonte_dor, \`local\`, intensidade, frequencia, duracao
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [id_aluno, id_paciente, descricao, tipo_dor, evolucao,
             fonte_dor, local, intensidade, frequencia, duracao]
        );

        for (const padrao of padroes) {
            await conexao.execute(
                "INSERT INTO triagem_padrao (id_triagem, padrao) VALUES (?, ?)",
                [resultado.insertId, padrao]
            );
        }

        await conexao.commit();

        res.status(201).json({
            mensagem: "Triagem cadastrada com sucesso!",
            id: resultado.insertId
        });

    } catch (error) {
        if (conexao) await conexao.rollback().catch(() => {});
        tratarErro(res, error, "cadastrar triagem");
    } finally {
        if (conexao) conexao.release();
    }
});

// LISTAR (filtros opcionais: ?id_paciente= &id_aluno=)
router.get("/", async (req, res) => {
    try {
        const condicoes = [];
        const valores = [];

        for (const filtro of ["id_paciente", "id_aluno"]) {
            if (req.query[filtro] !== undefined) {
                const id = idValido(req.query[filtro]);
                if (id === null) {
                    return res.status(400).json({ mensagem: `Filtro inválido: ${filtro}.` });
                }
                condicoes.push(`t.${filtro} = ?`);
                valores.push(id);
            }
        }

        const where = condicoes.length ? `WHERE ${condicoes.join(" AND ")}` : "";

        const [linhas] = await db.execute(
            `SELECT t.id, t.realizado_em, t.tipo_dor, t.\`local\`, t.intensidade, t.frequencia,
                    t.id_paciente, p.nome AS paciente_nome,
                    t.id_aluno, a.nome AS aluno_nome
             FROM triagem t
             JOIN paciente p ON p.id = t.id_paciente
             JOIN aluno a ON a.id = t.id_aluno
             ${where}
             ORDER BY t.realizado_em DESC`,
            valores
        );

        res.json(linhas);

    } catch (error) {
        tratarErro(res, error, "listar triagens");
    }
});

// BUSCAR TRIAGEM COMPLETA (com padrões, exames e avaliações)
router.get("/:id", async (req, res) => {
    try {
        const id = idValido(req.params.id);

        if (id === null) {
            return res.status(400).json({ mensagem: "ID inválido." });
        }

        const [triagens] = await db.execute(
            `SELECT t.*, p.nome AS paciente_nome, a.nome AS aluno_nome
             FROM triagem t
             JOIN paciente p ON p.id = t.id_paciente
             JOIN aluno a ON a.id = t.id_aluno
             WHERE t.id = ?`,
            [id]
        );

        if (triagens.length === 0) {
            return res.status(404).json({ mensagem: "Triagem não encontrada." });
        }

        const [[padroes], [esclerotomo], [motilidade], [sensibilidade], [banca]] = await Promise.all([
            db.execute("SELECT id, padrao FROM triagem_padrao WHERE id_triagem = ?", [id]),
            db.execute(
                `SELECT e.*, c.segmento, c.estrutura_ossea_fascia
                 FROM exame_esclerotomo e JOIN esclerotomos c ON c.id = e.id_esclerotomo
                 WHERE e.id_triagem = ?`, [id]),
            db.execute(
                `SELECT e.*, c.segmento, c.acao
                 FROM exame_motilidade e JOIN miotomos c ON c.id = e.id_miotomo
                 WHERE e.id_triagem = ?`, [id]),
            db.execute(
                `SELECT e.*, c.segmento, c.area_cutanea
                 FROM exame_sensibilidade e JOIN dermatomos c ON c.id = e.id_dermatomo
                 WHERE e.id_triagem = ?`, [id]),
            db.execute(
                `SELECT b.id, b.id_professor, pr.nome AS professor_nome, b.nota, b.avaliado_em
                 FROM banca b JOIN professor pr ON pr.id = b.id_professor
                 WHERE b.id_triagem = ?`, [id])
        ]);

        res.json({
            ...triagens[0],
            padroes,
            exames: { esclerotomo, motilidade, sensibilidade },
            banca
        });

    } catch (error) {
        tratarErro(res, error, "buscar triagem");
    }
});

// ADICIONAR UM PADRÃO A UMA TRIAGEM EXISTENTE
router.post("/:id/padroes", async (req, res) => {
    try {
        const id = idValido(req.params.id);
        const padrao = textoOuNull((req.body || {}).padrao);

        if (id === null) {
            return res.status(400).json({ mensagem: "ID inválido." });
        }

        if (!padrao || padrao.length > 100) {
            return res.status(400).json({
                mensagem: "Informe o padrão (até 100 caracteres)."
            });
        }

        const [resultado] = await db.execute(
            "INSERT INTO triagem_padrao (id_triagem, padrao) VALUES (?, ?)",
            [id, padrao]
        );

        res.status(201).json({
            mensagem: "Padrão adicionado com sucesso!",
            id: resultado.insertId
        });

    } catch (error) {
        tratarErro(res, error, "adicionar padrão");
    }
});

module.exports = router;
