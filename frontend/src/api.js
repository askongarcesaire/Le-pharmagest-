const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

async function requete(chemin, options = {}) {
  const token = localStorage.getItem("token");
  const reponse = await fetch(`${BASE_URL}${chemin}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  if (reponse.status === 204) return null;
  const data = await reponse.json().catch(() => null);

  if (!reponse.ok) {
    throw new Error(data?.erreur || "Une erreur est survenue.");
  }
  return data;
}

export const api = {
  connexion: (email, mot_de_passe) =>
    requete("/auth/connexion", { method: "POST", body: JSON.stringify({ email, mot_de_passe }) }),

  dashboard: () => requete("/dashboard"),

  medicaments: {
    liste: (q = "") => requete(`/medicaments${q ? `?q=${encodeURIComponent(q)}` : ""}`),
    alertes: () => requete("/medicaments/alertes"),
    creer: (payload) => requete("/medicaments", { method: "POST", body: JSON.stringify(payload) }),
    modifier: (id, payload) => requete(`/medicaments/${id}`, { method: "PUT", body: JSON.stringify(payload) }),
    supprimer: (id) => requete(`/medicaments/${id}`, { method: "DELETE" }),
  },

  ventes: {
    liste: () => requete("/ventes"),
    creer: (lignes) => requete("/ventes", { method: "POST", body: JSON.stringify({ lignes }) }),
  },
};
