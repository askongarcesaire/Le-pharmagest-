import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

router.get("/", async (req, res) => {
  try {
    const [chiffreAffaires, nbVentes, nbMedicaments, alertes, topProduits] = await Promise.all([
      pool.query("SELECT COALESCE(SUM(total), 0) AS total FROM ventes WHERE cree_le >= CURRENT_DATE - INTERVAL '30 days'"),
      pool.query("SELECT COUNT(*)::int AS count FROM ventes WHERE cree_le >= CURRENT_DATE - INTERVAL '30 days'"),
      pool.query("SELECT COUNT(*)::int AS count FROM medicaments"),
      pool.query(`
        SELECT COUNT(*)::int AS count FROM medicaments
        WHERE quantite_stock <= seuil_alerte OR date_peremption <= CURRENT_DATE + INTERVAL '30 days'
      `),
      pool.query(`
        SELECT m.nom, SUM(vl.quantite)::int AS quantite_vendue
        FROM vente_lignes vl
        JOIN medicaments m ON m.id = vl.medicament_id
        JOIN ventes v ON v.id = vl.vente_id
        WHERE v.cree_le >= CURRENT_DATE - INTERVAL '30 days'
        GROUP BY m.nom
        ORDER BY quantite_vendue DESC
        LIMIT 5
      `),
    ]);

    res.json({
      chiffre_affaires_30j: Number(chiffreAffaires.rows[0].total),
      nombre_ventes_30j: nbVentes.rows[0].count,
      nombre_medicaments: nbMedicaments.rows[0].count,
      nombre_alertes: alertes.rows[0].count,
      top_produits: topProduits.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreur: "Erreur serveur." });
  }
});

export default router;
