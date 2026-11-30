const express = require("express");
const db = require("../config/database");
const { idValido, textoOuNull, tratarErro } = require("./helpers");

/*
 * Gera as rotas POST /, GET / e GET /:id de uma tabela simples.
 *
 * campos: [{ nome, tipo: "texto" | "id", obrigatorio, max }]
 * filtros: nomes de colunas (ids) que podem ser usados na query string do GET /
 */
function criarRotas({
    tabela,
    singular,
    campos,
    filtros = [],
    ordem = "id DESC",
    mensagemDuplicado
}) {
    const router = express.Router();

    // CADASTRAR
    router.post("/", async (req, res) => {
        try {
            const corpo = req.body || {};
            const valores = [];

            for (const campo of campos) {
                const valor =
                    campo.tipo === "id"
                        ? idValido(corpo[campo.nome])
                        : textoOuNull(corpo[campo.nome]);

                if (valor === null && campo.obrigatorio) {
                    return res.status(400).json({
                        mensagem: `Campo obrigatório ausente ou inválido: ${campo.nome}.`
                    });
                }

                if (campo.max && typeof valor === "string" && valor.length > campo.max) {
                    return res.status(400).json({
                        mensagem: `O campo ${campo.nome} aceita no máximo ${campo.max} caracteres.`
                    });
                }

                valores.push(valor);
            }

            const colunas = campos.map((c) => `\`${c.nome}\``).join(", ");
            const marcadores = campos.map(() => "?").join(", ");

            const [resultado] = await db.execute(
                `INSERT INTO \`${tabela}\` (${colunas}) VALUES (${marcadores})`,
                valores
            );

            res.status(201).json({
                mensagem: `${singular} cadastrado(a) com sucesso!`,
                id: resultado.insertId
            });

        } catch (error) {
            tratarErro(res, error, `cadastrar ${singular}`, mensagemDuplicado);
        }
    });

    // LISTAR (com filtros opcionais por id)
    router.get("/", async (req, res) => {
        try {
            const condicoes = [];
            const valores = [];

            for (const filtro of filtros) {
                if (req.query[filtro] !== undefined) {
                    const id = idValido(req.query[filtro]);
                    if (id === null) {
                        return res.status(400).json({ mensagem: `Filtro inválido: ${filtro}.` });
                    }
                    condicoes.push(`\`${filtro}\` = ?`);
                    valores.push(id);
                }
            }

            const where = condicoes.length ? `WHERE ${condicoes.join(" AND ")}` : "";

            const [linhas] = await db.execute(
                `SELECT * FROM \`${tabela}\` ${where} ORDER BY ${ordem}`,
                valores
            );

            res.json(linhas);

        } catch (error) {
            tratarErro(res, error, `listar ${singular}`);
        }
    });

    // BUSCAR POR ID
    router.get("/:id", async (req, res) => {
        try {
            const id = idValido(req.params.id);

            if (id === null) {
                return res.status(400).json({ mensagem: "ID inválido." });
            }

            const [linhas] = await db.execute(
                `SELECT * FROM \`${tabela}\` WHERE id = ?`,
                [id]
            );

            if (linhas.length === 0) {
                return res.status(404).json({ mensagem: `${singular} não encontrado(a).` });
            }

            res.json(linhas[0]);

        } catch (error) {
            tratarErro(res, error, `buscar ${singular}`);
        }
    });

    return router;
}

module.exports = criarRotas;
