// Funções auxiliares compartilhadas pelas rotas

// Retorna o número inteiro positivo ou null se for inválido
function idValido(valor) {
  if (
    valor === undefined ||
    valor === null ||
    typeof valor === "boolean" ||
    typeof valor === "object"
  ) {
    return null;
  }

  if (typeof valor === "string" && valor.trim() === "") {
    return null;
  }

  const n = Number(valor);
  return Number.isInteger(n) && n > 0 ? n : null;
}

// Retorna o texto sem espaços nas pontas, ou null se vazio/ausente
function textoOuNull(valor) {
  if (
    valor === undefined ||
    valor === null ||
    typeof valor === "boolean" ||
    typeof valor === "object"
  ) {
    return null;
  }

  const texto = String(valor).trim();
  return texto === "" ? null : texto;
}

// Resposta padrão para erros do banco
function tratarErro(res, error, acao, mensagemDuplicado) {
  console.error(`Erro ao ${acao}:`, error.message);

  if (error.code === "ER_NO_REFERENCED_ROW_2") {
    return res.status(400).json({
      mensagem:
        "Um dos registros referenciados (aluno, paciente, triagem etc.) não existe.",
    });
  }

  if (error.code === "ER_DUP_ENTRY") {
    return res.status(409).json({
      mensagem: mensagemDuplicado || "Registro duplicado.",
    });
  }

  return res.status(500).json({
    mensagem: `Erro interno ao ${acao}.`,
  });
}

module.exports = { idValido, textoOuNull, tratarErro };
