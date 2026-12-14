import api from "./axios";

export async function parSecteur(debut, fin) {
  const params = {};

  if (debut) {
    params.debut = debut;
  }

  if (fin) {
    params.fin = fin;
  }

  const { data } = await api.get("/statistiques/secteurs", { params });

  return data.statistiques;
}
