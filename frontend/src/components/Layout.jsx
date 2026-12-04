import { NavLink, useNavigate } from "react-router-dom";

export default function Layout({ children }) {
  const navigate = useNavigate();
  const utilisateur = JSON.parse(localStorage.getItem("utilisateur") || "null");

  function deconnexion() {
    localStorage.removeItem("token");
    localStorage.removeItem("utilisateur");
    navigate("/connexion");
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">℞</span>
          <span className="brand-name">PharmaGest</span>
        </div>
        <nav className="nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Tableau de bord
          </NavLink>
          <NavLink to="/medicaments" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Médicaments
          </NavLink>
          <NavLink to="/ventes" className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}>
            Ventes
          </NavLink>
        </nav>
        <div className="sidebar-footer">
          <div className="user-tag">
            <span className="user-name">{utilisateur?.nom || "Utilisateur"}</span>
            <span className="user-role">{utilisateur?.role}</span>
          </div>
          <button className="btn-ghost" onClick={deconnexion}>
            Déconnexion
          </button>
        </div>
      </aside>
      <main className="content">{children}</main>
    </div>
  );
}
