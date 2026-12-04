import { Router } from "express";
import { pool } from "../db.js";

const router = Router();

// Historique des ventes avec leurs lignes
router.get("/", async (req, res) => {
  try {
    const { rows: ventes } = await pool.query(`
      SELECT v.id, v.total, v.cree_le, u.nom AS vendeur
      FROM ventes v
      LEFT JOIN utilisateurs u ON u.id = v.utilisateur_id
      ORDER BY v.cree_le DESC
      LIMIT 100
    `);

    const { rows: lignes } = await pool.query(`
      SELECT vl.vente_id, vl.quantite, vl.prix_unitaire, m.nom AS medicament
      FROM vente_lignes vl
      JOIN medicaments m ON m.id = vl.medicament_id
    `);

    const ventesAvecLignes = ventes.map((v) => ({
      ...v,
      lignes: lignes.filter((l) => l.vente_id === v.id),
    }));

    res.json(ventesAvecLignes);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreur: "Erreur serveur." });
  }
});

// Enregistrer une nouvelle vente (transaction) : { lignes: [{ medicament_id, quantite }] }
router.post("/", async (req, res) => {
  const { lignes } = req.body;
  if (!Array.isArray(lignes) || lignes.length === 0) {
    return res.status(400).json({ erreur: "La vente doit contenir au moins une ligne." });
  }

  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    let total = 0;
    const lignesDetaillees = [];

    for (const ligne of lignes) {
      const { rows } = await client.query("SELECT * FROM medicaments WHERE id = $1 FOR UPDATE", [
        ligne.medicament_id,
      ]);
      const med = rows[0];
      if (!med) throw { statut: 404, message: `Médicament ${ligne.medicament_id} introuvable.` };
      if (med.quantite_stock < ligne.quantite) {
        throw { statut: 409, message: `Stock insuffisant pour ${med.nom}.` };
      }

      await client.query("UPDATE medicaments SET quantite_stock = quantite_stock - $1 WHERE id = $2", [
        ligne.quantite,
        med.id,
      ]);

      const sousTotal = Number(med.prix_unitaire) * ligne.quantite;
      total += sousTotal;
      lignesDetaillees.push({ medicament_id: med.id, quantite: ligne.quantite, prix_unitaire: med.prix_unitaire });
    }

    const { rows: venteRows } = await client.query(
      "INSERT INTO ventes (utilisateur_id, total) VALUES ($1, $2) RETURNING *",
      [req.utilisateur?.id ?? null, total]
    );
    const vente = venteRows[0];

    for (const l of lignesDetaillees) {
      await client.query(
        "INSERT INTO vente_lignes (vente_id, medicament_id, quantite, prix_unitaire) VALUES ($1, $2, $3, $4)",
        [vente.id, l.medicament_id, l.quantite, l.prix_unitaire]
      );
    }

    await client.query("COMMIT");
    res.status(201).json({ ...vente, lignes: lignesDetaillees });
  } catch (err) {
    await client.query("ROLLBACK");
    if (err.statut) return res.status(err.statut).json({ erreur: err.message });
    console.error(err);
    res.status(500).json({ erreur: "Erreur serveur." });
  } finally {
    client.release();
  }
});

export default router;
