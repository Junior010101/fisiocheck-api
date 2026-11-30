const express = require("express");
const router = express.Router();
const db = require("../config/database");
const { idValido, tratarErro } = require("../utils/helpers");

const SELECT_BANCA = `
    SELECT b.id, b.id_professor, pr.nome AS professor_nome,
           b.id_triagem, b.nota, b.avaliado_em
    FROM banca b
    JOIN professor pr ON pr.id = b.id_professor
`;

function parseNota(valor) {
  if (valor === undefined || valor === null || valor === "") {
    return null;
  }

  if (
    typeof valor === "boolean" ||
    Array.isArray(valor) ||
    typeof valor === "object"
  ) {
    return NaN;
  }

  if (typeof valor === "string" && valor.trim() === "") {
    return null;
  }

  const numero = Number(valor);
  if (!Number.isFinite(numero)) {
    return NaN;
  }

  return numero;
}

// REGISTRAR AVALIAÇÃO DE UMA TRIAGEM
router.post("/", async (req, res) => {
  try {
    const corpo = req.body || {};
    const id_professor = idValido(corpo.id_professor);
    const id_triagem = idValido(corpo.id_triagem);

    if (!id_professor || !id_triagem) {
      return res.status(400).json({
        mensagem: "Informe id_professor, id_triagem e nota.",
      });
    }

    const nota = parseNota(corpo.nota);

    if (nota === null) {
      return res.status(400).json({
        mensagem: "Informe id_professor, id_triagem e nota.",
      });
    }

    if (Number.isNaN(nota) || nota < 0 || nota > 10) {
      return res.status(400).json({
        mensagem: "A nota deve ser um número entre 0 e 10.",
      });
    }

    const [resultado] = await db.execute(
      "INSERT INTO banca (id_professor, id_triagem, nota) VALUES (?, ?, ?)",
      [id_professor, id_triagem, nota],
    );

    res.status(201).json({
      mensagem: "Avaliação registrada com sucesso!",
      id: resultado.insertId,
    });
  } catch (error) {
    tratarErro(
      res,
      error,
      "registrar avaliação",
      "Esse professor já avaliou essa triagem.",
    );
  }
});

// LISTAR (filtros opcionais: ?id_triagem= &id_professor=)
router.get("/", async (req, res) => {
  try {
    const condicoes = [];
    const valores = [];

    for (const filtro of ["id_triagem", "id_professor"]) {
      if (req.query[filtro] !== undefined) {
        const id = idValido(req.query[filtro]);
        if (id === null) {
          return res
            .status(400)
            .json({ mensagem: `Filtro inválido: ${filtro}.` });
        }
        condicoes.push(`b.${filtro} = ?`);
        valores.push(id);
      }
    }

    const where = condicoes.length ? `WHERE ${condicoes.join(" AND ")}` : "";

    const [linhas] = await db.execute(
      `${SELECT_BANCA} ${where} ORDER BY b.avaliado_em DESC`,
      valores,
    );

    res.json(linhas);
  } catch (error) {
    tratarErro(res, error, "listar avaliações");
  }
});

// BUSCAR POR ID
router.get("/:id", async (req, res) => {
  try {
    const id = idValido(req.params.id);

    if (id === null) {
      return res.status(400).json({ mensagem: "ID inválido." });
    }

    const [linhas] = await db.execute(`${SELECT_BANCA} WHERE b.id = ?`, [id]);

    if (linhas.length === 0) {
      return res.status(404).json({ mensagem: "Avaliação não encontrada." });
    }

    res.json(linhas[0]);
  } catch (error) {
    tratarErro(res, error, "buscar avaliação");
  }
});

module.exports = router;
