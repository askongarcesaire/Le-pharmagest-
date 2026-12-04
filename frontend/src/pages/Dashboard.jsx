import { useEffect, useState } from "react";
import Layout from "../components/Layout";
import { api } from "../api";

const formatFCFA = (n) => new Intl.NumberFormat("fr-FR").format(Math.round(n * 655.96)) + " FCFA";
const formatEUR = (n) => new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n);

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [alertes, setAlertes] = useState([]);
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    Promise.all([api.dashboard(), api.medicaments.alertes()])
      .then(([s, a]) => {
        setStats(s);
        setAlertes(a);
      })
      .catch((err) => setErreur(err.message));
  }, []);

  return (
    <Layout>
      <header className="page-header">
        <div>
          <span className="eyebrow">Aperçu</span>
          <h1>Tableau de bord</h1>
        </div>
      </header>

      {erreur && <div className="alerte-erreur">{erreur}</div>}

      {stats && (
        <div className="stat-grid">
          <div className="stat-card">
            <span className="stat-label">Chiffre d'affaires (30j)</span>
            <span className="stat-value mono">{formatEUR(stats.chiffre_affaires_30j)}</span>
            <span className="stat-sub">{formatFCFA(stats.chiffre_affaires_30j)}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Ventes (30j)</span>
            <span className="stat-value mono">{stats.nombre_ventes_30j}</span>
          </div>
          <div className="stat-card">
            <span className="stat-label">Médicaments référencés</span>
            <span className="stat-value mono">{stats.nombre_medicaments}</span>
          </div>
          <div className="stat-card stat-card--warning">
            <span className="stat-label">Alertes actives</span>
            <span className="stat-value mono">{stats.nombre_alertes}</span>
          </div>
        </div>
      )}

      <div className="panel-grid">
        <section className="panel">
          <h2>Alertes stock &amp; péremption</h2>
          {alertes.length === 0 ? (
            <p className="empty">Aucune alerte pour le moment.</p>
          ) : (
            <ul className="alert-list">
              {alertes.map((m) => (
                <li key={m.id} className="alert-item">
                  <span className={`label-tag ${m.stock_bas ? "label-tag--stock" : "label-tag--peremption"}`}>
                    {m.stock_bas ? "Stock bas" : "Péremption proche"}
                  </span>
                  <div>
                    <strong>{m.nom}</strong>
                    <div className="alert-meta mono">
                      Stock : {m.quantite_stock} · Péremption : {new Date(m.date_peremption).toLocaleDateString("fr-FR")}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="panel">
          <h2>Produits les plus vendus (30j)</h2>
          {stats?.top_produits?.length ? (
            <ul className="rank-list">
              {stats.top_produits.map((p, i) => (
                <li key={p.nom} className="rank-item">
                  <span className="rank-index">{String(i + 1).padStart(2, "0")}</span>
                  <span>{p.nom}</span>
                  <span className="mono rank-qty">{p.quantite_vendue} u.</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="empty">Pas encore de ventes enregistrées.</p>
          )}
        </section>
      </div>
    </Layout>
  );
}
