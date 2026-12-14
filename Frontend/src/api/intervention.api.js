import api from "./axios";

export async function listInterventions({ statut, secteur } = {}) {
  const params = {};

  if (statut) {
    params.statut = statut;
  }

  if (secteur) {
    params.secteur = secteur;
  }

  const { data } = await api.get("/interventions", { params });

  return data.interventions;
}

export async function getIntervention(id) {
  const { data } = await api.get(`/interventions/${id}`);

  return data.intervention;
}

export async function createIntervention(payload) {
  const { data } = await api.post("/interventions", payload);

  return data.intervention;
}

export async function addNote(id, texte) {
  const { data } = await api.post(`/interventions/${id}/notes`, { texte });

  return data.note;
}

export async function proches(rayon) {
  const { data } = await api.get("/interventions/proches", {
    params: { rayon },
  });

  return data.interventions;
}

export async function prendreEnCharge(id, rayon) {
  const { data } = await api.patch(`/interventions/${id}/prise-en-charge`, {
    rayon,
  });

  return data.intervention;
}

export async function changerStatut(id, statut) {
  const { data } = await api.patch(`/interventions/${id}/statut`, { statut });

  return data.intervention;
}
