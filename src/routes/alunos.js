const express = require("express");
const bcrypt = require("bcryptjs");
const router = express.Router();
const db = require("../config/database");
const { idValido, textoOuNull, tratarErro } = require("../utils/helpers");

// Nunca devolvemos a senha nas respostas
const COLUNAS = "id, matricula, nome, criado_em";

// CADASTRAR Aluno
router.post("/", async (req, res) => {
  try {
    const corpo = req.body || {};
    const matricula = textoOuNull(corpo.matricula);
    const nome = textoOuNull(corpo.nome);
    const senhaRaw = corpo.senha;

    if (!matricula || !nome || senhaRaw === undefined || senhaRaw === null) {
      return res.status(400).json({
        mensagem: "Preencha matrícula, nome e senha.",
      });
    }

    if (typeof senhaRaw !== "string") {
      return res.status(400).json({
        mensagem: "A senha deve ser um texto válido.",
      });
    }

    const senha = senhaRaw.trim();

    if (!senha) {
      return res.status(400).json({
        mensagem: "Preencha matrícula, nome e senha.",
      });
    }

    if (matricula.length > 50 || nome.length > 100) {
      return res.status(400).json({
        mensagem: "Matrícula (máx. 50) ou nome (máx. 100) muito longo.",
      });
    }

    if (senha.length < 6) {
      return res.status(400).json({
        mensagem: "A senha deve ter pelo menos 6 caracteres.",
      });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const [resultado] = await db.execute(
      "INSERT INTO aluno (matricula, nome, senha) VALUES (?, ?, ?)",
      [matricula, nome, senhaHash],
    );

    res.status(201).json({
      mensagem: "Aluno cadastrado(a) com sucesso!",
      id: resultado.insertId,
    });
  } catch (error) {
    tratarErro(
      res,
      error,
      "cadastrar Aluno",
      "Já existe um cadastro com essa matrícula.",
    );
  }
});

// LISTAR
router.get("/", async (req, res) => {
  try {
    const [linhas] = await db.execute(
      `SELECT ${COLUNAS} FROM aluno ORDER BY nome ASC`,
    );
    res.json(linhas);
  } catch (error) {
    tratarErro(res, error, "listar aluno");
  }
});

// BUSCAR POR MATRÍCULA (usado pelo login do front)
router.get("/matricula/:matricula", async (req, res) => {
  try {
    const matricula = textoOuNull(req.params.matricula);

    if (!matricula) {
      return res.status(400).json({ mensagem: "Matrícula inválida." });
    }

    if (matricula.length > 50) {
      return res.status(400).json({ mensagem: "Matrícula muito longa." });
    }

    const [linhas] = await db.execute(
      `SELECT ${COLUNAS} FROM aluno WHERE matricula = ?`,
      [matricula],
    );

    if (linhas.length === 0) {
      return res.status(404).json({ mensagem: "Matrícula não encontrada." });
    }

    res.json(linhas[0]);
  } catch (error) {
    tratarErro(res, error, "buscar aluno por matrícula");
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
      `SELECT ${COLUNAS} FROM aluno WHERE id = ?`,
      [id],
    );

    if (linhas.length === 0) {
      return res.status(404).json({ mensagem: "Aluno não encontrado(a)." });
    }

    res.json(linhas[0]);
  } catch (error) {
    tratarErro(res, error, "buscar Aluno");
  }
});

module.exports = router;
