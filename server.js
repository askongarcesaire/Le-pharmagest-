import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import { seedAdmin } from "./db.js";
import { verifierToken } from "./middleware/auth.js";
import authRoutes from "./routes/auth.js";
import medicamentsRoutes from "./routes/medicaments.js";
import ventesRoutes from "./routes/ventes.js";
import dashboardRoutes from "./routes/dashboard.js";

dotenv.config();

const app = express();
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());

app.get("/api/sante", (req, res) => res.json({ statut: "ok" }));

app.use("/api/auth", authRoutes);

app.use("/api/medicaments", verifierToken, medicamentsRoutes);
app.use("/api/ventes", verifierToken, ventesRoutes);
app.use("/api/dashboard", verifierToken, dashboardRoutes);

app.use((req, res) => res.status(404).json({ erreur: "Route introuvable." }));

const PORT = process.env.PORT || 4000;

seedAdmin()
  .then(() => {
    app.listen(PORT, () => console.log(`✔ API PharmaGest sur http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("Erreur au démarrage (vérifie DATABASE_URL) :", err.message);
    process.exit(1);
  });
