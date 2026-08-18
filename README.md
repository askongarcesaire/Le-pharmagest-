# PharmaGest — Système de gestion de pharmacie

Application full-stack de gestion d'une pharmacie : inventaire des médicaments, ventes en caisse, alertes de stock bas et de péremption, tableau de bord avec statistiques.

**Stack :** React (Vite) · Node.js / Express · PostgreSQL · JWT

## Fonctionnalités

- Authentification (rôles admin / pharmacien)
- Gestion des médicaments (CRUD, recherche)
- Alertes automatiques : stock sous le seuil, péremption à 30 jours
- Enregistrement des ventes avec décrémentation du stock en transaction
- Tableau de bord : chiffre d'affaires, ventes du mois, produits les plus vendus

## Structure du projet

```
pharmacie-app/
├── backend/          # API REST Express
│   ├── src/
│   │   ├── routes/   # auth, medicaments, ventes, dashboard
│   │   ├── middleware/
│   │   └── server.js
│   └── database/
│       └── schema.sql
└── frontend/         # Interface React (Vite)
    └── src/
        ├── pages/
        └── components/
```

## Installation

### Prérequis
- Node.js ≥ 18
- PostgreSQL ≥ 14

### 1. Base de données

```bash
createdb pharmagest
psql -d pharmagest -f backend/database/schema.sql
```

### 2. Backend

```bash
cd backend
cp .env.example .env
# Éditer .env avec vos identifiants PostgreSQL
npm install
npm run dev
```

L'API démarre sur `http://localhost:4000`. Un compte admin est créé automatiquement au premier lancement :
`admin@pharmagest.local` / `admin123` (à changer immédiatement).

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

L'application est disponible sur `http://localhost:5173`.

## Roadmap

- [ ] Export PDF des factures
- [ ] Gestion multi-pharmacie
- [ ] Notifications par email pour les alertes de péremption
- [ ] Tests automatisés (Jest / Vitest)

## Auteur

Développé par Cesaire — [GitHub](https://github.com/) · [LinkedIn](https://linkedin.com/)

## Licence

MIT
