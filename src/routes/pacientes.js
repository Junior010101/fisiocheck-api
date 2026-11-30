const express = require("express");
const router = express.Router();
const db = require("../config/database");
const { idValido, textoOuNull, tratarErro } = require("../utils/helpers");

const SEXOS_VALIDOS = ["masculino", "feminino", "outro"];
const DATA_ISO_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// Remove máscara do telefone: "(81) 99999-9999" -> "81999999999"
function limparTelefone(telefone) {
  const texto = textoOuNull(telefone);
  if (!texto) return null;
  const digitos = texto.replace(/\D/g, "");
  return digitos || null;
}

function dataValida(data) {
  if (typeof data !== "string") return false;
  const limpa = data.trim();
  if (!DATA_ISO_REGEX.test(limpa)) return false;

  const [ano, mes, dia] = limpa.split("-").map(Number);
  const dt = new Date(Date.UTC(ano, mes - 1, dia));
  return (
    dt.getUTCFullYear() === ano &&
    dt.getUTCMonth() === mes - 1 &&
    dt.getUTCDate() === dia
  );
}

// CADASTRAR PACIENTE
router.post("/", async (req, res) => {
  try {
    const corpo = req.body || {};

    const dataNascimento =
      typeof corpo.data_nascimento === "string"
        ? corpo.data_nascimento.trim()
        : "";
    const nome = textoOuNull(corpo.nome);
    const sexo = textoOuNull(corpo.sexo)?.toLowerCase() || null;
    const telefoneLimpo = limparTelefone(corpo.telefone);
    const cor = textoOuNull(corpo.cor);
    const estadoCivil = textoOuNull(corpo.estado_civil);
    const escolaridade = textoOuNull(corpo.escolaridade);
    const ocupacao = textoOuNull(corpo.ocupacao);
    const queixa = textoOuNull(corpo.queixa);
    const dificuldades = textoOuNull(corpo.dificuldades);
    const habitos = textoOuNull(corpo.habitos);
    const sintoma = textoOuNull(corpo.sintoma);
    const inicioSintomas = textoOuNull(corpo.inicio_sintomas);
    const localizacaoDor = textoOuNull(corpo.localizacao_dor);
    const doencasAnteriores = textoOuNull(corpo.doencas_anteriores);
    const cirurgiasLesoes = textoOuNull(corpo.cirurgias_lesoes);
    const medicamentos = textoOuNull(corpo.medicamentos);
    const historicoFamiliar = textoOuNull(corpo.historico_familiar);
    const atividadeFisica = textoOuNull(corpo.atividade_fisica);
    const sono = textoOuNull(corpo.sono);
    const rotina = textoOuNull(corpo.rotina);
    const objetivos = textoOuNull(corpo.objetivos);

    if (!dataNascimento || !nome || !sexo || !queixa || !sintoma) {
      return res.status(400).json({
        mensagem: "Preencha todos os campos obrigatórios.",
      });
    }

    if (!SEXOS_VALIDOS.includes(sexo)) {
      return res.status(400).json({
        mensagem: "Sexo inválido. Use 'masculino', 'feminino' ou 'outro'.",
      });
    }

    if (!dataValida(dataNascimento)) {
      return res.status(400).json({
        mensagem: "Data de nascimento inválida. Use o formato AAAA-MM-DD.",
      });
    }

    if (telefoneLimpo && telefoneLimpo.length > 11) {
      return res.status(400).json({
        mensagem: "Telefone inválido. Use DDD + número (até 11 dígitos).",
      });
    }

    let intensidadeDor = null;
    const rawIntensidade = corpo.intensidade_dor;
    if (
      rawIntensidade !== undefined &&
      rawIntensidade !== null &&
      rawIntensidade !== "" &&
      typeof rawIntensidade !== "boolean" &&
      !Array.isArray(rawIntensidade)
    ) {
      const parsed = Number(rawIntensidade);
      if (!Number.isInteger(parsed) || parsed < 0 || parsed > 10) {
        return res.status(400).json({
          mensagem: "Intensidade da dor deve ser um número inteiro de 0 a 10.",
        });
      }
      intensidadeDor = parsed;
    } else if (
      rawIntensidade !== undefined &&
      rawIntensidade !== null &&
      rawIntensidade !== ""
    ) {
      return res.status(400).json({
        mensagem: "Intensidade da dor deve ser um número inteiro de 0 a 10.",
      });
    }

    const limites = [
      [nome, 100, "nome"],
      [cor, 15, "cor"],
      [estadoCivil, 30, "estado_civil"],
      [escolaridade, 50, "escolaridade"],
      [ocupacao, 50, "ocupacao"],
      [dificuldades, 100, "dificuldades"],
      [habitos, 100, "habitos"],
      [inicioSintomas, 100, "inicio_sintomas"],
      [localizacaoDor, 100, "localizacao_dor"],
      [atividadeFisica, 100, "atividade_fisica"],
      [sono, 100, "sono"],
    ];

    for (const [valor, max, campo] of limites) {
      if (valor && valor.length > max) {
        return res.status(400).json({
          mensagem: `O campo ${campo} aceita no máximo ${max} caracteres.`,
        });
      }
    }

    const sql = `
            INSERT INTO paciente (
                data_nascimento, nome, sexo, telefone, cor, estado_civil,
                escolaridade, ocupacao, queixa, dificuldades, habitos, sintoma,
                inicio_sintomas, localizacao_dor, intensidade_dor,
                doencas_anteriores, cirurgias_lesoes, medicamentos,
                historico_familiar, atividade_fisica, sono, rotina, objetivos
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;

    const valores = [
      dataNascimento,
      nome,
      sexo,
      telefoneLimpo,
      cor,
      estadoCivil,
      escolaridade,
      ocupacao,
      queixa,
      dificuldades,
      habitos,
      sintoma,
      inicioSintomas,
      localizacaoDor,
      intensidadeDor,
      doencasAnteriores,
      cirurgiasLesoes,
      medicamentos,
      historicoFamiliar,
      atividadeFisica,
      sono,
      rotina,
      objetivos,
    ];

    const [resultado] = await db.execute(sql, valores);

    res.status(201).json({
      mensagem: "Paciente cadastrado com sucesso!",
      id: resultado.insertId,
    });
  } catch (error) {
    tratarErro(res, error, "cadastrar paciente");
  }
});

// LISTAR PACIENTES
router.get("/", async (req, res) => {
  try {
    const [pacientes] = await db.execute(
      `SELECT id, nome, data_nascimento, sexo, telefone, ocupacao,
                    queixa, sintoma, criado_em,
                    localizacao_dor, intensidade_dor
             FROM paciente
             ORDER BY criado_em DESC`,
    );

    res.json(pacientes);
  } catch (error) {
    tratarErro(res, error, "listar pacientes");
  }
});

// BUSCAR PACIENTE POR ID
router.get("/:id", async (req, res) => {
  try {
    const id = idValido(req.params.id);

    if (id === null) {
      return res.status(400).json({ mensagem: "ID inválido." });
    }

    const [linhas] = await db.execute("SELECT * FROM paciente WHERE id = ?", [
      id,
    ]);

    if (linhas.length === 0) {
      return res.status(404).json({ mensagem: "Paciente não encontrado." });
    }

    res.json(linhas[0]);
  } catch (error) {
    tratarErro(res, error, "buscar paciente");
  }
});

module.exports = router;
