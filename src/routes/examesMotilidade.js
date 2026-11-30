const criarRotas = require("../utils/criarRotas");

module.exports = criarRotas({
    tabela: "exame_motilidade",
    singular: "Exame de motilidade",
    filtros: ["id_triagem"],
    campos: [
        { nome: "id_triagem", tipo: "id", obrigatorio: true },
        { nome: "id_miotomo", tipo: "id", obrigatorio: true },
        { nome: "escala", tipo: "texto", obrigatorio: true, max: 50 },
        { nome: "regiao", tipo: "texto", obrigatorio: true, max: 100 },
        { nome: "observacao", tipo: "texto", obrigatorio: false }
    ]
});
