import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { api } from "../api";

export default function Ventes() {
  const [medicaments, setMedicaments] = useState([]);
  const [historique, setHistorique] = useState([]);
  const [panier, setPanier] = useState([]);
  const [erreur, setErreur] = useState("");
  const [succes, setSucces] = useState("");

  useEffect(() => {
    api.medicaments.liste().then(setMedicaments).catch((e) => setErreur(e.message));
    api.ventes.liste().then(setHistorique).catch((e) => setErreur(e.message));
  }, []);

  function ajouterAuPanier(medicamentId) {
    const med = medicaments.find((m) => m.id === Number(medicamentId));
    if (!med) return;
    setPanier((p) => {
      const existe = p.find((l) => l.medicament_id === med.id);
      if (existe) {
        return p.map((l) => (l.medicament_id === med.id ? { ...l, quantite: l.quantite + 1 } : l));
      }
      return [...p, { medicament_id: med.id, nom: med.nom, prix_unitaire: med.prix_unitaire, quantite: 1 }];
    });
  }

  function modifierQuantite(id, quantite) {
    setPanier((p) => p.map((l) => (l.medicament_id === id ? { ...l, quantite: Math.max(1, quantite) } : l)));
  }

  function retirer(id) {
    setPanier((p) => p.filter((l) => l.medicament_id !== id));
  }

  const total = panier.reduce((s, l) => s + l.prix_unitaire * l.quantite, 0);

  async function encaisser() {
    setErreur("");
    setSucces("");
    try {
      await api.ventes.creer(panier.map(({ medicament_id, quantite }) => ({ medicament_id, quantite })));
      setSucces("Vente enregistrée avec succès.");
      setPanier([]);
      api.ventes.liste().then(setHistorique);
      api.medicaments.liste().then(setMedicaments);
    } catch (err) {
      setErreur(err.message);
    }
  }

  return (
    <Layout>
      <header className="page-header">
        <div>
          <span className="eyebrow">Caisse</span>
          <h1>Ventes</h1>
        </div>
      </header>

      {erreur && <div className="alerte-erreur">{erreur}</div>}
      {succes && <div className="alerte-succes">{succes}</div>}

      <div className="panel-grid">
        <section className="panel">
          <h2>Nouvelle vente</h2>
          <select className="select-input" defaultValue="" onChange={(e) => e.target.value && ajouterAuPanier(e.target.value)}>
            <option value="" disabled>Sélectionner un médicament...</option>
            {medicaments.map((m) => (
              <option key={m.id} value={m.id} disabled={m.quantite_stock === 0}>
                {m.nom} — {Number(m.prix_unitaire).toFixed(2)} € ({m.quantite_stock} en stock)
              </option>
            ))}
          </select>

          {panier.length > 0 ? (
            <>
              <ul className="cart-list">
                {panier.map((l) => (
                  <li key={l.medicament_id} className="cart-item">
                    <span>{l.nom}</span>
                    <input
                      type="number"
                      min="1"
                      className="cart-qty mono"
                      value={l.quantite}
                      onChange={(e) => modifierQuantite(l.medicament_id, Number(e.target.value))}
                    />
                    <span className="mono">{(l.prix_unitaire * l.quantite).toFixed(2)} €</span>
                    <button className="btn-danger" onClick={() => retirer(l.medicament_id)}>×</button>
                  </li>
                ))}
              </ul>
              <div className="cart-total">
                <span>Total</span>
                <span className="mono">{total.toFixed(2)} €</span>
              </div>
              <button className="btn-primary" onClick={encaisser}>Encaisser</button>
            </>
          ) : (
            <p className="empty">Ajoute des médicaments au panier pour démarrer une vente.</p>
          )}
        </section>

        <section className="panel">
          <h2>Historique récent</h2>
          {historique.length === 0 ? (
            <p className="empty">Aucune vente enregistrée.</p>
          ) : (
            <ul className="history-list">
              {historique.map((v) => (
                <li key={v.id} className="history-item">
                  <div className="history-head">
                    <span className="mono">#{v.id}</span>
                    <span>{new Date(v.cree_le).toLocaleString("fr-FR")}</span>
                    <span className="mono">{Number(v.total).toFixed(2)} €</span>
                  </div>
                  <div className="history-lines">
                    {v.lignes.map((l, i) => (
                      <span key={i}>{l.medicament} × {l.quantite}</span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Layout>
  );
}
