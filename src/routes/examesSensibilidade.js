const criarRotas = require("../utils/criarRotas");

module.exports = criarRotas({
    tabela: "exame_sensibilidade",
    singular: "Exame de sensibilidade",
    filtros: ["id_triagem"],
    mensagemDuplicado: "Esse dermátomo já foi registrado para essa triagem.",
    campos: [
        { nome: "id_triagem", tipo: "id", obrigatorio: true },
        { nome: "id_dermatomo", tipo: "id", obrigatorio: true },
        { nome: "alteracao", tipo: "texto", obrigatorio: true },
        { nome: "regiao", tipo: "texto", obrigatorio: true, max: 100 },
        { nome: "observacao", tipo: "texto", obrigatorio: false }
    ]
});
