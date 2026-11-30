const criarRotas = require("../utils/criarRotas");

module.exports = criarRotas({
    tabela: "dermatomos",
    singular: "Dermátomo",
    ordem: "id ASC",
    campos: [
        { nome: "segmento", tipo: "texto", obrigatorio: true, max: 50 },
        { nome: "area_cutanea", tipo: "texto", obrigatorio: true }
    ]
});
