import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";
import { verifierToken, reserverAuxAdmins } from "../middleware/auth.js";

const router = Router();

router.post("/connexion", async (req, res) => {
  const { email, mot_de_passe } = req.body;
  if (!email || !mot_de_passe) {
    return res.status(400).json({ erreur: "Email et mot de passe requis." });
  }

  try {
    const { rows } = await pool.query("SELECT * FROM utilisateurs WHERE email = $1", [email]);
    const utilisateur = rows[0];
    if (!utilisateur) {
      return res.status(401).json({ erreur: "Identifiants incorrects." });
    }

    const motDePasseValide = await bcrypt.compare(mot_de_passe, utilisateur.mot_de_passe);
    if (!motDePasseValide) {
      return res.status(401).json({ erreur: "Identifiants incorrects." });
    }

    const token = jwt.sign(
      { id: utilisateur.id, nom: utilisateur.nom, role: utilisateur.role },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    res.json({
      token,
      utilisateur: { id: utilisateur.id, nom: utilisateur.nom, email: utilisateur.email, role: utilisateur.role },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ erreur: "Erreur serveur." });
  }
});

// Création de comptes pharmaciens — réservée à l'admin
router.post("/inscription", verifierToken, reserverAuxAdmins, async (req, res) => {
  const { nom, email, mot_de_passe, role } = req.body;
  if (!nom || !email || !mot_de_passe) {
    return res.status(400).json({ erreur: "Champs manquants." });
  }

  try {
    const hash = await bcrypt.hash(mot_de_passe, 10);
    const { rows } = await pool.query(
      "INSERT INTO utilisateurs (nom, email, mot_de_passe, role) VALUES ($1, $2, $3, $4) RETURNING id, nom, email, role",
      [nom, email, hash, role === "admin" ? "admin" : "pharmacien"]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === "23505") {
      return res.status(409).json({ erreur: "Cet email est déjà utilisé." });
    }
    console.error(err);
    res.status(500).json({ erreur: "Erreur serveur." });
  }
});

export default router;
