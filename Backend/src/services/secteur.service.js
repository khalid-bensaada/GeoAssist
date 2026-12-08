const Secteur = require("../models/Secteur");

function list(actif) {
    const filter = actif === "true" ? {actif: true} : {};

    return Secteur.find(filter).sort({ code: 1});
}

module.exports = {list};