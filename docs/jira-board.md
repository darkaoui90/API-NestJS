# Board Jira — Backend Billetterie (Brief 1/2)

Decoupage en **Epics → User Stories → Tasks**. Chaque tache correspond a une
branche Git (`une branche par fonctionnalite`). Statuts : `DONE`, `IN PROGRESS`,
`TODO`.

> Astuce soutenance : ce tableau prouve la planification demandee. Les colonnes
> Jira conseillees sont : Backlog / To Do / In Progress / In Review / Done.

---

## EPIC 1 — Socle technique & configuration

| Ticket | Titre | Branche | Estimation | Statut |
|--------|-------|---------|-----------|--------|
| BILL-1 | Initialiser le depot et la structure backend | `chore/scaffold` | 2h | DONE |
| BILL-2 | Bootstrap NestJS + config .env + connexion MongoDB | `chore/app-bootstrap` | 2h | DONE |
| BILL-3 | docker-compose MongoDB local | `chore/docker-compose` | 1h | DONE |

**Criteres d'acceptation** : `npm run build` passe ; `docker compose up -d` demarre
Mongo ; `MONGODB_URI`, `PORT`, `NODE_ENV` lus via `@nestjs/config` ; `.env` non versionne.

---

## EPIC 2 — Elements transversaux (validation, pipes, interceptors)

| Ticket | Titre | Branche | Estimation | Statut |
|--------|-------|---------|-----------|--------|
| BILL-4 | Pipe ObjectId (rejet 400 sur id mal forme) | `feat/objectid-pipe` | 1h | DONE |
| BILL-5 | Interceptor de journalisation (methode, route, statut, duree) | `feat/logging-interceptor` | 1h | DONE |
| BILL-6 | ValidationPipe global (whitelist, forbidNonWhitelisted, transform) | `chore/app-bootstrap` | 0.5h | DONE |

**Criteres d'acceptation** : id mal forme -> 400 ; chaque requete loggee ; champ
inconnu -> 400.

---

## EPIC 3 — API Evenements & persistance

| Ticket | Titre | Branche | Estimation | Statut |
|--------|-------|---------|-----------|--------|
| BILL-7 | Schema Mongoose Event + categories de billets (tarifs/stocks) | `feat/event-schema` | 2h | DONE |
| BILL-8 | DTO evenements (create, update, query) + validation | `feat/event-dtos` | 2h | DONE |
| BILL-9 | CRUD evenements (service, controller, module) | `feat/events-module` | 4h | DONE |
| BILL-10 | Filtres (categorie, recherche, periode) + pagination | `feat/events-module` | 2h | DONE |

**Criteres d'acceptation** : CRUD complet ; tarifs >= 0 et capacites >= 1 ;
`remaining = capacity` a la creation ; 404 si evenement absent.

---

## EPIC 4 — API Reservations & regles metier

| Ticket | Titre | Branche | Estimation | Statut |
|--------|-------|---------|-----------|--------|
| BILL-11 | Schema Mongoose Reservation + statut | `feat/reservation-schema` | 1.5h | DONE |
| BILL-12 | DTO reservations (create, query) | `feat/reservation-dtos` | 1h | DONE |
| BILL-13 | Creation reservation + decrementation atomique du stock | `feat/reservations-module` | 4h | DONE |
| BILL-14 | Consultation (liste filtrable + detail avec infos evenement) | `feat/reservations-module` | 2h | DONE |
| BILL-15 | Annulation + restitution du stock sans double annulation | `feat/reservations-module` | 2h | DONE |

**Criteres d'acceptation** : existence evenement/categorie verifiee ; stock
insuffisant -> 409 ; annulation restitue les places une seule fois.

---

## EPIC 5 — Outillage & donnees

| Ticket | Titre | Branche | Estimation | Statut |
|--------|-------|---------|-----------|--------|
| BILL-16 | Script de seed idempotent | `feat/seed` | 2h | DONE |
| BILL-17 | Collection de requetes HTTP documentee | `docs/documentation` | 1h | DONE |

**Criteres d'acceptation** : `npm run seed` relançable sans doublon ; collection
`requests.http` couvrant cas 201/400/404/409.

---

## EPIC 6 — Tests

| Ticket | Titre | Branche | Estimation | Statut |
|--------|-------|---------|-----------|--------|
| BILL-18 | Tests unitaires EventsService (Jest, model mocke) | `test/events-unit` | 2h | DONE |
| BILL-19 | Tests unitaires ReservationsService (reservation, stock) | `test/reservations-unit` | 2h | DONE |
| BILL-20 | Tests d'integration Supertest (/events) | `test/events-e2e` | 2h | DONE |

**Criteres d'acceptation** : `npm test` et `npm run test:e2e` verts ; cas nominaux
et erreurs couverts.

---

## EPIC 7 — Documentation

| Ticket | Titre | Branche | Estimation | Statut |
|--------|-------|---------|-----------|--------|
| BILL-21 | Diagramme d'architecture NestJS | `docs/documentation` | 1h | DONE |
| BILL-22 | Modele conceptuel/logique MongoDB | `docs/documentation` | 1h | DONE |
| BILL-23 | Contrat REST + README | `docs/documentation` | 2h | DONE |

---

## Backlog (Brief 2 — hors scope actuel)

| Ticket | Titre | Statut |
|--------|-------|--------|
| BILL-24 | Authentification JWT | TODO |
| BILL-25 | Guards & roles | TODO |
| BILL-26 | Filtre global d'exceptions | TODO |
| BILL-27 | Configuration CORS finale | TODO |
| BILL-28 | Bonus : statistiques par evenement | TODO |
| BILL-29 | Bonus : suppression logique des evenements reserves | TODO |

---

## Resume d'avancement

- **Termine (DONE)** : 23 tickets — socle complet, teste et documente.
- **A venir (Brief 2)** : 6 tickets (auth, securite, bonus).
