const criarRotas = require("../utils/criarRotas");

module.exports = criarRotas({
    tabela: "miotomos",
    singular: "Miótomo",
    ordem: "id ASC",
    campos: [
        { nome: "segmento", tipo: "texto", obrigatorio: true, max: 50 },
        { nome: "acao", tipo: "texto", obrigatorio: true }
    ]
});
