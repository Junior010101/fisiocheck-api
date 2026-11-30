const criarRotas = require("../utils/criarRotas");

module.exports = criarRotas({
    tabela: "esclerotomos",
    singular: "Esclerótomo",
    ordem: "id ASC",
    campos: [
        { nome: "segmento", tipo: "texto", obrigatorio: true, max: 50 },
        { nome: "estrutura_ossea_fascia", tipo: "texto", obrigatorio: true }
    ]
});
