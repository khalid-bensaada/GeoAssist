export function formatSecteur(secteur) {
  if (!secteur) {
    return "-";
  }

  return `${secteur.code} - ${secteur.libelle}`;
}
