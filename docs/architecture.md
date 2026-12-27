# Architecture NestJS

## Vue d'ensemble

L'API est organisee en **modules** independants. Chaque module regroupe un
controleur (couche HTTP), un service (logique metier) et un schema Mongoose
(persistance). NestJS relie le tout grace a l'**injection de dependances**.

```
                        ┌──────────────────────────────┐
  Requete HTTP  ───────▶│        LoggingInterceptor      │  (journalise methode,
                        │   (interceptor global)         │   route, statut, duree)
                        └───────────────┬────────────────┘
                                        │
                        ┌───────────────▼────────────────┐
                        │        ValidationPipe global     │ (whitelist + transform
                        │   + ParseObjectIdPipe (params)   │  + forbidNonWhitelisted)
                        └───────────────┬────────────────┘
                                        │
             ┌──────────────────────────┴──────────────────────────┐
             │                                                      │
   ┌─────────▼──────────┐                              ┌────────────▼───────────┐
   │  EventsController   │                              │ ReservationsController  │
   └─────────┬──────────┘                              └────────────┬───────────┘
             │ appelle                                               │ appelle
   ┌─────────▼──────────┐                              ┌────────────▼───────────┐
   │   EventsService     │◀──── reutilise le model ────│  ReservationsService    │
   └─────────┬──────────┘        Event (stock)         └────────────┬───────────┘
             │                                                       │
   ┌─────────▼──────────┐                              ┌────────────▼───────────┐
   │  Event (Mongoose)   │                              │ Reservation (Mongoose) │
   └────────────────────┘                              └────────────────────────┘
                         \                            /
                          \       MongoDB            /
                           └────────────────────────┘
```

## Modules

| Module             | Role                                                        |
|--------------------|-------------------------------------------------------------|
| `AppModule`        | Racine : charge la config (.env) et la connexion MongoDB.   |
| `EventsModule`     | CRUD des evenements + gestion des categories de billets.    |
| `ReservationsModule` | Creation / consultation / annulation des reservations.    |

## Elements transversaux (`common/`)

- `ParseObjectIdPipe` : rejette en **400** un id MongoDB mal forme.
- `LoggingInterceptor` : journalise chaque requete (methode, route, statut, duree).

## Cycle d'une requete NestJS

1. **Interceptor** (avant) : demarre le chrono.
2. **Pipe** : valide/transforme les donnees (DTO) et les params (ObjectId).
3. **Controller** : recoit la requete, ne contient aucune logique metier.
4. **Service** : execute la regle metier et parle a Mongoose.
5. **Mongoose/MongoDB** : lecture/ecriture.
6. **Interceptor** (apres) : calcule la duree et journalise.
