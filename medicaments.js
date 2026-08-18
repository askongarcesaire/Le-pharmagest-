import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// Liste tous les médicaments, avec recherche optionnelle ?q=
router.get("/", async (req, res) => {
  const { q } = req.query;
  try {
    const { rows } = q
      ? await pool.query(
          "SELECT * FROM medicaments WHERE nom ILIKE $1 OR categorie ILIKE $1 ORDER BY nom",
          [`%${q}%`]
        )
      : await pool.query("SELECT * FROM medicaments ORDER BY nom");
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreur: "Erreur serveur." });
  }
});

// Alertes : stock bas ou péremption dans les 30 jours
router.get("/alertes", async (req, res) => {
  try {
    const { rows } = await pool.query(`
      SELECT *,
        (quantite_stock <= seuil_alerte) AS stock_bas,
        (date_peremption <= CURRENT_DATE + INTERVAL '30 days') AS peremption_proche
      FROM medicaments
      WHERE quantite_stock <= seuil_alerte
         OR date_peremption <= CURRENT_DATE + INTERVAL '30 days'
      ORDER BY date_peremption ASC
    `);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreur: "Erreur serveur." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM medicaments WHERE id = $1", [req.params.id]);
    if (!rows[0]) return res.status(404).json({ erreur: "Médicament introuvable." });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreur: "Erreur serveur." });
  }
});

router.post("/", async (req, res) => {
  const { nom, categorie, fabricant, prix_unitaire, quantite_stock, seuil_alerte, date_peremption } = req.body;
  if (!nom || prix_unitaire == null || !date_peremption) {
    return res.status(400).json({ erreur: "Nom, prix et date de péremption sont requis." });
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO medicaments (nom, categorie, fabricant, prix_unitaire, quantite_stock, seuil_alerte, date_peremption)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [nom, categorie, fabricant, prix_unitaire, quantite_stock ?? 0, seuil_alerte ?? 10, date_peremption]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreur: "Erreur serveur." });
  }
});

router.put("/:id", async (req, res) => {
  const { nom, categorie, fabricant, prix_unitaire, quantite_stock, seuil_alerte, date_peremption } = req.body;
  try {
    const { rows } = await pool.query(
      `UPDATE medicaments SET
         nom = COALESCE($1, nom),
         categorie = COALESCE($2, categorie),
         fabricant = COALESCE($3, fabricant),
         prix_unitaire = COALESCE($4, prix_unitaire),
         quantite_stock = COALESCE($5, quantite_stock),
         seuil_alerte = COALESCE($6, seuil_alerte),
         date_peremption = COALESCE($7, date_peremption),
         modifie_le = NOW()
       WHERE id = $8 RETURNING *`,
      [nom, categorie, fabricant, prix_unitaire, quantite_stock, seuil_alerte, date_peremption, req.params.id]
    );
    if (!rows[0]) return res.status(404).json({ erreur: "Médicament introuvable." });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreur: "Erreur serveur." });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const { rowCount } = await pool.query("DELETE FROM medicaments WHERE id = $1", [req.params.id]);
    if (!rowCount) return res.status(404).json({ erreur: "Médicament introuvable." });
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreur: "Erreur serveur." });
  }
});

export default router;
