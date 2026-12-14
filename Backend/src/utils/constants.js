const ROLES = Object.freeze({
  CLIENT: "client",
  TECHNICIEN: "technicien",
});

const STATUTS = Object.freeze({
  A_PRENDRE_EN_CHARGE: "a_prendre_en_charge",
  AFFECTEE: "affectee",
  EN_COURS: "en_cours",
  TERMINEE: "terminee",
});

const TRANSITIONS = {
  affectee: ["en_cours"],
  en_cours: ["terminee"],
};


module.exports = { ROLES, STATUTS, TRANSITIONS };
