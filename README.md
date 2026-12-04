# PharmaGest

Application de gestion de pharmacie : inventaire des médicaments, ventes, alertes de stock bas et de péremption, tableau de bord.

## Technologies

Node.js · Express · PostgreSQL · JWT

## Installation

### 1. Base de données

createdb pharmagest
psql -d pharmagest -f backend/database/schema.sql

### 2. Backend

cd backend
cp .env.example .env
npm install
npm run dev

L'API démarre sur http://localhost:4000.
