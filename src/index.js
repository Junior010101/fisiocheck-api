const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const express = require("express");
const cors = require("cors");
const db = require("./config/database");

const rotas = [
  { caminho: "/api/pacientes", router: require("./routes/pacientes") },
  { caminho: "/api/alunos", router: require("./routes/alunos") },
  { caminho: "/api/professores", router: require("./routes/professores") },
  { caminho: "/api/triagens", router: require("./routes/triagens") },
  { caminho: "/api/bancas", router: require("./routes/bancas") },
  { caminho: "/api/esclerotomos", router: require("./routes/esclerotomos") },
  { caminho: "/api/miotomos", router: require("./routes/miotomos") },
  { caminho: "/api/dermatomos", router: require("./routes/dermatomos") },
  {
    caminho: "/api/exames-esclerotomo",
    router: require("./routes/examesEsclerotomo"),
  },
  {
    caminho: "/api/exames-motilidade",
    router: require("./routes/examesMotilidade"),
  },
  {
    caminho: "/api/exames-sensibilidade",
    router: require("./routes/examesSensibilidade"),
  },
];

const app = express();

app.use(cors());
app.use(express.json());

for (const { caminho, router } of rotas) {
  app.use(caminho, router);
}

app.get("/api/status", (req, res) => {
  res.json({
    api: "online",
    mensagem: "API do FisioCheck funcionando!",
  });
});

app.get("/api/database", async (req, res) => {
  try {
    const [resultado] = await db.query("SELECT 1 AS conectado");

    res.json({
      banco: "online",
      conectado: resultado[0]?.conectado === 1,
    });
  } catch (error) {
    console.error("Erro ao conectar ao banco:", error.message);

    res.status(500).json({
      banco: "offline",
      erro: "Não foi possível conectar ao banco de dados.",
    });
  }
});

// Rota não encontrada
app.use((req, res) => {
  res.status(404).json({ mensagem: "Rota não encontrada." });
});

// JSON malformado e outros erros não tratados
app.use((err, req, res, next) => {
  console.error("Erro não tratado:", err.message);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    mensagem:
      status === 400 ? "Requisição inválida." : "Erro interno do servidor.",
  });
});

const API_PORT = Number(process.env.API_PORT || 3000);

app.listen(API_PORT, () => {
  console.log(`FisioCheck API rodando na porta ${API_PORT}`);
});
