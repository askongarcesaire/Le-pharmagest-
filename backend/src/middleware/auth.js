import jwt from "jsonwebtoken";

export function verifierToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ erreur: "Authentification requise." });
  }

  const token = authHeader.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.utilisateur = payload;
    next();
  } catch {
    return res.status(401).json({ erreur: "Session invalide ou expirée." });
  }
}

export function reserverAuxAdmins(req, res, next) {
  if (req.utilisateur?.role !== "admin") {
    return res.status(403).json({ erreur: "Action réservée aux administrateurs." });
  }
  next();
}
