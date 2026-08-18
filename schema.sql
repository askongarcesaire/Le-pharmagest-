-- Schéma de la base de données "PharmaGest"
-- À exécuter avec : psql -U postgres -d pharmagest -f database/schema.sql

CREATE TABLE IF NOT EXISTS utilisateurs (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    mot_de_passe VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'pharmacien' CHECK (role IN ('admin', 'pharmacien')),
    cree_le TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS medicaments (
    id SERIAL PRIMARY KEY,
    nom VARCHAR(150) NOT NULL,
    categorie VARCHAR(100),
    fabricant VARCHAR(150),
    prix_unitaire NUMERIC(10, 2) NOT NULL CHECK (prix_unitaire >= 0),
    quantite_stock INTEGER NOT NULL DEFAULT 0 CHECK (quantite_stock >= 0),
    seuil_alerte INTEGER NOT NULL DEFAULT 10,
    date_peremption DATE NOT NULL,
    cree_le TIMESTAMP DEFAULT NOW(),
    modifie_le TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ventes (
    id SERIAL PRIMARY KEY,
    utilisateur_id INTEGER REFERENCES utilisateurs(id),
    total NUMERIC(10, 2) NOT NULL DEFAULT 0,
    cree_le TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vente_lignes (
    id SERIAL PRIMARY KEY,
    vente_id INTEGER REFERENCES ventes(id) ON DELETE CASCADE,
    medicament_id INTEGER REFERENCES medicaments(id),
    quantite INTEGER NOT NULL CHECK (quantite > 0),
    prix_unitaire NUMERIC(10, 2) NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_medicaments_peremption ON medicaments(date_peremption);
CREATE INDEX IF NOT EXISTS idx_ventes_date ON ventes(cree_le);

-- Compte admin par défaut (mot de passe: admin123, à changer après le premier login)
-- Le hash ci-dessous est généré par bcrypt côté backend au premier démarrage (voir src/db.js seed)
