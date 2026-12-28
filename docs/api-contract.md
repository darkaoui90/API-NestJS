# Contrat REST

Base URL : `http://localhost:3000`
Documentation interactive (Swagger) : `http://localhost:3000/docs`

## Evenements

### POST /events
Cree un evenement.
```json
{
  "title": "Concert de jazz",
  "description": "Soiree jazz",
  "category": "concert",
  "location": "Casablanca",
  "startDate": "2026-06-01T20:00:00.000Z",
  "endDate": "2026-06-01T23:00:00.000Z",
  "ticketCategories": [
    { "name": "Standard", "price": 150, "capacity": 200 },
    { "name": "VIP", "price": 400, "capacity": 50 }
  ]
}
```
- **201** : evenement cree (avec `remaining = capacity`).
- **400** : DTO invalide.

### GET /events
Liste paginee + filtres.

| Query param | Exemple              | Description                       |
|-------------|----------------------|-----------------------------------|
| `category`  | `concert`            | Filtre par categorie              |
| `search`    | `jazz`               | Recherche dans le titre           |
| `from`      | `2026-01-01`         | Debut de periode (startDate >=)   |
| `to`        | `2026-12-31`         | Fin de periode (startDate <=)     |
| `page`      | `1`                  | Page (defaut 1)                   |
| `limit`     | `10`                 | Taille de page (defaut 10)        |

Reponse :
```json
{ "data": [ ... ], "meta": { "total": 3, "page": 1, "limit": 10, "totalPages": 1 } }
```

### GET /events/:id
- **200** : l'evenement.
- **400** : id mal forme.
- **404** : evenement inexistant.

### GET /events/:id/stats
Statistiques de vente (bonus) calculees sur le stock courant.
```json
{
  "eventId": "665f...",
  "title": "Concert de jazz",
  "categories": [
    { "name": "VIP", "price": 400, "capacity": 50, "remaining": 48, "sold": 2, "revenue": 800 }
  ],
  "totals": { "capacity": 250, "remaining": 248, "sold": 2, "revenue": 800, "occupancyRate": 0.8 }
}
```
- **200** / **400** (id mal forme) / **404**.

### PATCH /events/:id
Mise a jour partielle. Memes codes 200 / 400 / 404.

### DELETE /events/:id
- **200** : `{ "deleted": true }`.
- **404** : inexistant.

## Reservations

### POST /reservations
```json
{
  "eventId": "665f1b2c3d4e5f6a7b8c9d0e",
  "ticketCategoryName": "VIP",
  "quantity": 2,
  "customerName": "Amine Darkaoui",
  "customerEmail": "amine@example.com"
}
```
- **201** : reservation creee, stock decremente.
- **400** : DTO invalide OU categorie de billet inexistante.
- **404** : evenement inexistant.
- **409** : stock insuffisant.

### GET /reservations
Filtres : `eventId`, `status` (`CONFIRMED` | `CANCELLED`).
Les reservations incluent les infos utiles de l'evenement (populate).

### GET /reservations/:id
- **200** / **400** (id mal forme) / **404**.

### PATCH /reservations/:id/cancel
- **200** : reservation annulee, places restituees.
- **404** : inexistante.
- **409** : deja annulee (pas de double annulation).
