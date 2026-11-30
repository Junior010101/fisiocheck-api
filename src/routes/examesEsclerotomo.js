const criarRotas = require("../utils/criarRotas");

module.exports = criarRotas({
    tabela: "exame_esclerotomo",
    singular: "Exame de esclerótomo",
    filtros: ["id_triagem"],
    campos: [
        { nome: "id_triagem", tipo: "id", obrigatorio: true },
        { nome: "id_esclerotomo", tipo: "id", obrigatorio: true },
        { nome: "regiao", tipo: "texto", obrigatorio: true, max: 100 },
        { nome: "dor_referida", tipo: "texto", obrigatorio: true, max: 100 },
        { nome: "observacao", tipo: "texto", obrigatorio: false }
    ]
});
