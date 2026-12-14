export const ROLES = {
  CLIENT: "client",
  TECHNICIEN: "technicien",
};

export const STATUTS = {
  A_PRENDRE_EN_CHARGE: "a_prendre_en_charge",
  AFFECTEE: "affectee",
  EN_COURS: "en_cours",
  TERMINEE: "terminee",
};

export const STATUT_LABELS = {
  [STATUTS.A_PRENDRE_EN_CHARGE]: "À prendre en charge",
  [STATUTS.AFFECTEE]: "Affectée",
  [STATUTS.EN_COURS]: "En cours",
  [STATUTS.TERMINEE]: "Terminée",
};

export const TOKEN_KEY = "token";

export function getHomePath(role) {
  if (role === ROLES.CLIENT) return "/client";
  if (role === ROLES.TECHNICIEN) return "/technicien";
  return "/login";
}
