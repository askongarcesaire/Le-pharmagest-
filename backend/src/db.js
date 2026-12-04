import pg from "pg";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Crée le compte admin par défaut au premier démarrage si aucun utilisateur n'existe
export async function seedAdmin() {
  const { rows } = await pool.query("SELECT COUNT(*)::int AS count FROM utilisateurs");
  if (rows[0].count === 0) {
    const hash = await bcrypt.hash("admin123", 10);
    await pool.query(
      "INSERT INTO utilisateurs (nom, email, mot_de_passe, role) VALUES ($1, $2, $3, $4)",
      ["Administrateur", "admin@pharmagest.local", hash, "admin"]
    );
    console.log("✔ Compte admin créé : admin@pharmagest.local / admin123 (à changer)");
  }
}
