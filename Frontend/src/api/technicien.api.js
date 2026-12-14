import api from "./axios";

export async function updatePosition(location) {
  const { data } = await api.patch("/techniciens/me/position", { location });

  return data.user;
}

export async function updateDisponibilite(disponible) {
  const { data } = await api.patch("/techniciens/me/disponibilite", {
    disponible,
  });

  return data.user;
}
