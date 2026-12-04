import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { api } from "../api";

const VIDE = {
  nom: "",
  categorie: "",
  fabricant: "",
  prix_unitaire: "",
  quantite_stock: "",
  seuil_alerte: 10,
  date_peremption: "",
};

export default function Medicaments() {
  const [liste, setListe] = useState([]);
  const [recherche, setRecherche] = useState("");
  const [formulaire, setFormulaire] = useState(VIDE);
  const [editionId, setEditionId] = useState(null);
  const [erreur, setErreur] = useState("");
  const [afficherFormulaire, setAfficherFormulaire] = useState(false);

  async function charger(q = "") {
    try {
      const data = await api.medicaments.liste(q);
      setListe(data);
    } catch (err) {
      setErreur(err.message);
    }
  }

  useEffect(() => {
    charger();
  }, []);

  function rechercher(e) {
    e.preventDefault();
    charger(recherche);
  }

  function ouvrirEdition(m) {
    setEditionId(m.id);
    setFormulaire({
      ...m,
      date_peremption: m.date_peremption?.slice(0, 10),
    });
    setAfficherFormulaire(true);
  }

  function ouvrirCreation() {
    setEditionId(null);
    setFormulaire(VIDE);
    setAfficherFormulaire(true);
  }

  async function soumettre(e) {
    e.preventDefault();
    setErreur("");
    const payload = {
      ...formulaire,
      prix_unitaire: Number(formulaire.prix_unitaire),
      quantite_stock: Number(formulaire.quantite_stock),
      seuil_alerte: Number(formulaire.seuil_alerte),
    };
    try {
      if (editionId) {
        await api.medicaments.modifier(editionId, payload);
      } else {
        await api.medicaments.creer(payload);
      }
      setAfficherFormulaire(false);
      setFormulaire(VIDE);
      charger(recherche);
    } catch (err) {
      setErreur(err.message);
    }
  }

  async function supprimer(id) {
    if (!confirm("Supprimer ce médicament ?")) return;
    try {
      await api.medicaments.supprimer(id);
      charger(recherche);
    } catch (err) {
      setErreur(err.message);
    }
  }

  return (
    <Layout>
      <header className="page-header">
        <div>
          <span className="eyebrow">Inventaire</span>
          <h1>Médicaments</h1>
        </div>
        <button className="btn-primary" onClick={ouvrirCreation}>
          + Ajouter un médicament
        </button>
      </header>

      <form onSubmit={rechercher} className="search-bar">
        <input
          placeholder="Rechercher par nom ou catégorie..."
          value={recherche}
          onChange={(e) => setRecherche(e.target.value)}
        />
        <button className="btn-ghost" type="submit">Rechercher</button>
      </form>

      {erreur && <div className="alerte-erreur">{erreur}</div>}

      {afficherFormulaire && (
        <div className="modal-backdrop" onClick={() => setAfficherFormulaire(false)}>
          <form className="modal-card" onClick={(e) => e.stopPropagation()} onSubmit={soumettre}>
            <h2>{editionId ? "Modifier le médicament" : "Nouveau médicament"}</h2>
            <div className="form-grid">
              <label>
                Nom
                <input required value={formulaire.nom} onChange={(e) => setFormulaire({ ...formulaire, nom: e.target.value })} />
              </label>
              <label>
                Catégorie
                <input value={formulaire.categorie || ""} onChange={(e) => setFormulaire({ ...formulaire, categorie: e.target.value })} />
              </label>
              <label>
                Fabricant
                <input value={formulaire.fabricant || ""} onChange={(e) => setFormulaire({ ...formulaire, fabricant: e.target.value })} />
              </label>
              <label>
                Prix unitaire (€)
                <input required type="number" step="0.01" value={formulaire.prix_unitaire} onChange={(e) => setFormulaire({ ...formulaire, prix_unitaire: e.target.value })} />
              </label>
              <label>
                Quantité en stock
                <input required type="number" value={formulaire.quantite_stock} onChange={(e) => setFormulaire({ ...formulaire, quantite_stock: e.target.value })} />
              </label>
              <label>
                Seuil d'alerte
                <input required type="number" value={formulaire.seuil_alerte} onChange={(e) => setFormulaire({ ...formulaire, seuil_alerte: e.target.value })} />
              </label>
              <label>
                Date de péremption
                <input required type="date" value={formulaire.date_peremption} onChange={(e) => setFormulaire({ ...formulaire, date_peremption: e.target.value })} />
              </label>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn-ghost" onClick={() => setAfficherFormulaire(false)}>Annuler</button>
              <button type="submit" className="btn-primary">{editionId ? "Enregistrer" : "Créer"}</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Catégorie</th>
              <th>Prix</th>
              <th>Stock</th>
              <th>Péremption</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {liste.map((m) => (
              <tr key={m.id}>
                <td>{m.nom}</td>
                <td>{m.categorie || "—"}</td>
                <td className="mono">{Number(m.prix_unitaire).toFixed(2)} €</td>
                <td className="mono">
                  <span className={m.quantite_stock <= m.seuil_alerte ? "pill pill--warning" : "pill"}>
                    {m.quantite_stock}
                  </span>
                </td>
                <td className="mono">{new Date(m.date_peremption).toLocaleDateString("fr-FR")}</td>
                <td className="row-actions">
                  <button className="btn-ghost" onClick={() => ouvrirEdition(m)}>Modifier</button>
                  <button className="btn-danger" onClick={() => supprimer(m.id)}>Supprimer</button>
                </td>
              </tr>
            ))}
            {liste.length === 0 && (
              <tr>
                <td colSpan="6" className="empty">Aucun médicament trouvé.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
