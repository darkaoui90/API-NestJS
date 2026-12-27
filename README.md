# API-NestJS — Plateforme de billetterie (Brief 1/2)

API REST modulaire en **TypeScript / NestJS** pour gerer des **evenements** et des
**reservations**, avec persistance **MongoDB / Mongoose**, validation par **DTO**,
**pipe ObjectId**, **interceptor** de journalisation, **seed** idempotent, et tests
**Jest + Supertest**.

## Stack

TypeScript · NestJS 10 · MongoDB · Mongoose · @nestjs/config · class-validator /
class-transformer · Docker Compose · Jest · Supertest · Swagger (bonus).

## Prerequis

- Node.js 18+ et npm
- Docker Desktop (pour MongoDB en local)

## Installation

```bash
cd backend
npm install
cp .env.example .env   # (Windows PowerShell : copy .env.example .env)
```

## Variables d'environnement

| Variable       | Role                         | Exemple                                     |
|----------------|------------------------------|---------------------------------------------|
| `PORT`         | Port HTTP de l'API           | `3000`                                       |
| `NODE_ENV`     | Environnement                | `development`                                |
| `MONGODB_URI`  | Connexion MongoDB            | `mongodb://localhost:27017/billetterie`      |

Le fichier `.env` n'est **jamais** versionne (voir `.gitignore`). Utilisez
`.env.example` comme modele.

## Demarrage

```bash
# 1. Demarrer MongoDB (depuis la racine du repo)
docker compose up -d

# 2. Remplir la base avec des donnees de demo (idempotent)
cd backend
npm run seed

# 3. Lancer l'API
npm run start:dev
```

API : <http://localhost:3000> — Documentation Swagger : <http://localhost:3000/docs>

## Scripts npm (dans `backend/`)

| Commande            | Description                                  |
|---------------------|----------------------------------------------|
| `npm run start:dev` | Lance l'API en mode watch                    |
| `npm run build`     | Compile TypeScript -> `dist/`                |
| `npm run lint`      | Verifie le style (ESLint)                    |
| `npm run seed`      | Remplit la base (sans doublon)               |
| `npm test`          | Tests unitaires Jest                         |
| `npm run test:e2e`  | Tests d'integration Supertest (Mongo memoire)|

## Endpoints (resume)

**Evenements** : `POST /events`, `GET /events` (filtres + pagination),
`GET /events/:id`, `PATCH /events/:id`, `DELETE /events/:id`.

**Reservations** : `POST /reservations`, `GET /reservations` (filtres),
`GET /reservations/:id`, `PATCH /reservations/:id/cancel`.

Contrat complet : [`docs/api-contract.md`](docs/api-contract.md).
Collection de requetes prete a l'emploi : [`backend/requests.http`](backend/requests.http).

## Documentation

- Architecture NestJS : [`docs/architecture.md`](docs/architecture.md)
- Modele de donnees MongoDB : [`docs/data-model.md`](docs/data-model.md)
- Contrat REST : [`docs/api-contract.md`](docs/api-contract.md)
- Comment tester (explique simplement) : [`HOW_TO_TEST.md`](HOW_TO_TEST.md)
- Explications du code + questions du jury : [`EXPLICATION.md`](EXPLICATION.md)

## Regles metier importantes

- A la creation d'un evenement, le stock `remaining` de chaque categorie de billet
  est initialise a sa `capacity`.
- Une reservation decremente le stock **atomiquement** (impossible de survendre).
- L'annulation restitue les places, **une seule fois** (pas de double annulation).
