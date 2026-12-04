import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";

export default function Login() {
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState("");
  const [chargement, setChargement] = useState(false);
  const navigate = useNavigate();

  async function soumettre(e) {
    e.preventDefault();
    setErreur("");
    setChargement(true);
    try {
      const data = await api.connexion(email, motDePasse);
      localStorage.setItem("token", data.token);
      localStorage.setItem("utilisateur", JSON.stringify(data.utilisateur));
      navigate("/");
    } catch (err) {
      setErreur(err.message);
    } finally {
      setChargement(false);
    }
  }

  return (
    <div className="login-screen">
      <div className="login-card">
        <div className="login-mark">℞</div>
        <h1>PharmaGest</h1>
        <p className="login-sub">Gestion de stock, ventes et alertes de péremption</p>

        <form onSubmit={soumettre} className="login-form">
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </label>
          <label>
            Mot de passe
            <input
              type="password"
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              required
            />
          </label>

          {erreur && <div className="alerte-erreur">{erreur}</div>}

          <button type="submit" className="btn-primary" disabled={chargement}>
            {chargement ? "Connexion..." : "Se connecter"}
          </button>
        </form>

        <p className="login-hint">Compte par défaut : admin@pharmagest.local / admin123</p>
      </div>
    </div>
  );
}
