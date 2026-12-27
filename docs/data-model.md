# Modele de donnees MongoDB

## Modele conceptuel

- Un **Evenement** possede plusieurs **categories de billets** (embarquees).
- Une **Reservation** reference **un** evenement et **une** categorie de billet.

```
Event (1) ──────< (N) Reservation
  │
  └── ticketCategories[] (sous-documents embarques)
```

## Choix de modelisation

On **embarque** les categories de billets dans l'evenement (et non une collection
separee) car :
- elles n'ont pas de sens en dehors de leur evenement,
- on lit toujours un evenement avec ses categories en une seule requete,
- la decrementation du stock se fait sur le meme document (operation atomique).

La **Reservation** est une collection separee car elle a son propre cycle de vie
(creation, annulation) et peut etre nombreuse. Elle **reference** l'evenement par
son `ObjectId`.

## Collection `events`

| Champ                 | Type       | Contraintes                       |
|-----------------------|------------|-----------------------------------|
| `title`               | string     | requis                            |
| `description`         | string     | optionnel                         |
| `category`            | string     | requis, indexe (filtre)           |
| `location`            | string     | requis                            |
| `startDate`           | Date       | requis                            |
| `endDate`             | Date       | requis                            |
| `ticketCategories[]`  | sous-doc   | voir ci-dessous                   |
| `createdAt/updatedAt` | Date       | auto (timestamps)                 |

### Sous-document `ticketCategory`

| Champ       | Type   | Contraintes       |
|-------------|--------|-------------------|
| `name`      | string | requis            |
| `price`     | number | >= 0              |
| `capacity`  | number | >= 1 (stock total)|
| `remaining` | number | >= 0 (stock restant)|

## Collection `reservations`

| Champ                | Type     | Contraintes                         |
|----------------------|----------|-------------------------------------|
| `event`              | ObjectId | ref `Event`, requis, indexe         |
| `ticketCategoryName` | string   | requis                              |
| `quantity`           | number   | >= 1                                |
| `customerName`       | string   | requis                              |
| `customerEmail`      | string   | requis (email valide)               |
| `unitPrice`          | number   | >= 0 (fige a la reservation)        |
| `totalPrice`         | number   | >= 0                                |
| `status`             | enum     | `CONFIRMED` \| `CANCELLED`          |
| `createdAt/updatedAt`| Date     | auto                                |

## Regles de stock

- A la creation d'un evenement : `remaining = capacity`.
- Reservation confirmee : `remaining -= quantity` (seulement si `remaining >= quantity`).
- Annulation : `remaining += quantity` (une seule fois, pas de double annulation).
