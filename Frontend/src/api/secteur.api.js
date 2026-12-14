import api from "./axios";

export async function listSecteurs({ actif = false } = {}) {
  const { data } = await api.get("/secteurs", {
    params: actif ? { actif: "true" } : {},
  });

  return data.secteurs;
}
