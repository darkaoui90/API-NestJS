# Explications du projet (pour la soutenance)

Ce document explique **ce qui a ete fait**, **comment le code fonctionne**, et
**les questions probables du jury** avec leurs reponses.

---

## 1. Ce qui a ete realise

- API REST NestJS modulaire dans `backend/`.
- 2 modules metier : **Events** (CRUD + filtres + pagination) et **Reservations**
  (creation avec regles de stock, consultation, annulation).
- Persistance **MongoDB** via **Mongoose** et `@nestjs/mongoose`.
- Validation globale par **DTO + class-validator** (`ValidationPipe` avec
  `whitelist`, `forbidNonWhitelisted`, `transform`).
- **Pipe personnalise** `ParseObjectIdPipe` : 400 sur id mal forme.
- **Interceptor** `LoggingInterceptor` : journalise methode, route, statut, duree.
- Script de **seed idempotent** (`npm run seed`).
- **Docker Compose** pour MongoDB.
- Tests **Jest** (services mockes) et **Supertest** (endpoints HTTP).
- Bonus : **Swagger** sur `/docs`, recherche texte, tri, pagination.

---

## 2. Comment le code est organise (et pourquoi)

On separe les responsabilites en 3 couches, reliees par l'**injection de dependances** :

1. **Controller** (`*.controller.ts`) : recoit la requete HTTP, lit les params/body,
   appelle le service. *Aucune* logique metier ni requete Mongoose ici.
2. **Service** (`*.service.ts`) : contient la logique metier et parle a Mongoose.
3. **Schema** (`schemas/*.schema.ts`) : decrit la forme des documents MongoDB.

Les **DTO** (`dto/*.dto.ts`) decrivent la forme des donnees **entrantes** et portent
les regles de validation (decorateurs `@IsString`, `@Min`, etc.).

### Pourquoi embarquer les categories de billets dans l'evenement ?
Une categorie de billet (VIP, Standard...) n'existe jamais seule : elle appartient a
un evenement. On la stocke donc **dans** le document evenement (sous-document). Ca
permet de lire l'evenement + ses stocks en une requete, et de modifier le stock de
maniere atomique sur le meme document.

---

## 3. Le cycle d'une requete NestJS (a savoir par coeur)

Exemple : `POST /reservations`

1. **Interceptor** (entree) : demarre un chronometre.
2. **ValidationPipe** : transforme le JSON en `CreateReservationDto` et le valide.
   Si invalide -> **400** immediat, on ne va pas plus loin.
3. **Controller** `ReservationsController.create()` : appelle le service.
4. **Service** `ReservationsService.create()` :
   - verifie que l'evenement existe (sinon 404),
   - verifie que la categorie existe (sinon 400),
   - decremente le stock de facon **atomique** (sinon 409),
   - cree la reservation.
5. **Mongoose** ecrit dans MongoDB.
6. **Interceptor** (sortie) : calcule la duree et journalise
   `POST /reservations 201 - 23ms`.

---

## 4. Le point technique le plus important : stock atomique

Pour eviter de **vendre deux fois la derniere place** (deux clients en meme temps),
on ne fait PAS "lire le stock puis ecrire". On fait une seule operation conditionnelle :

```ts
this.eventModel.findOneAndUpdate(
  {
    _id: eventId,
    'ticketCategories.name': ticketCategoryName,
    'ticketCategories.remaining': { $gte: quantity }, // condition : assez de stock
  },
  { $inc: { 'ticketCategories.$.remaining': -quantity } }, // decremente
  { new: true },
);
```

MongoDB garantit que cette operation est **atomique** sur un document. Si le stock
est insuffisant, le filtre ne matche pas, le resultat est `null`, et on renvoie
**409**. Impossible de survendre, meme sans transaction.

Pour l'**annulation**, meme idee : on bascule le statut
`CONFIRMED -> CANCELLED` seulement si il est encore `CONFIRMED` (condition dans le
filtre). Si c'est deja annule, resultat `null` -> **409** : pas de double restitution.

---

## 5. Questions probables du jury + reponses

**Q : C'est quoi l'injection de dependances ?**
R : NestJS cree et fournit automatiquement les objets dont une classe a besoin.
Le controller declare `constructor(private eventsService: EventsService)` et NestJS
lui passe une instance. Ca evite de faire `new` partout et rend le code testable
(on peut injecter un faux service dans les tests).

**Q : A quoi sert un DTO ? Difference avec le schema ?**
R : Le **DTO** decrit les donnees **entrantes** (API) et porte la validation. Le
**schema** Mongoose decrit le document **stocke** en base. On les separe pour ne pas
exposer la structure de la base directement a l'API.

**Q : Que font `whitelist` et `forbidNonWhitelisted` ?**
R : `whitelist` supprime les champs non declares dans le DTO. `forbidNonWhitelisted`
renvoie une 400 si un champ inconnu est envoye. Ca protege contre l'injection de
champs non prevus.

**Q : Pourquoi un pipe pour l'ObjectId ?**
R : Sans lui, un id mal forme provoquerait une erreur interne 500. Le pipe verifie
le format **avant** le service et renvoie une 400 propre.

**Q : A quoi sert l'interceptor ?**
R : A centraliser un comportement transversal (ici le logging) sans le repeter dans
chaque controller. Il s'execute autour de chaque requete.

**Q : Pourquoi MongoDB (NoSQL) et pas SQL ?**
R : Le modele est "document" : un evenement avec ses categories de billets forme un
tout naturel a stocker ensemble. La flexibilite du schema et l'operation atomique sur
un document conviennent bien a la gestion de stock ici.

**Q : Comment garantissez-vous qu'on ne survend pas ?**
R : Decrementation atomique `findOneAndUpdate` avec condition `remaining >= quantity`.
Voir section 4.

**Q : Le seed est idempotent, ca veut dire quoi ?**
R : On peut le relancer sans creer de doublons. On utilise `updateOne(..., { upsert:
true })` avec le titre comme cle : si l'evenement existe on le met a jour, sinon on
le cree.

**Q : Comment testez-vous sans vraie base ?**
R : Pour les tests unitaires, on **mocke** le model Mongoose (faux objet avec
`jest.fn()`). Pour les tests d'integration, on utilise `mongodb-memory-server`, une
base MongoDB en memoire, donc pas besoin de Docker pour lancer les tests.

**Q : Pouvez-vous analyser ce test ?** (exemple a montrer)
R : Dans `reservations.service.spec.ts`, le test "stock insuffisant" force
`findOneAndUpdate` a renvoyer `null` (condition de stock non satisfaite) et verifie
que le service leve bien une `ConflictException` (409). On teste donc la **regle
metier**, pas MongoDB.

---

## 6. Ce qui est volontairement hors-scope (brief 2)

Authentification JWT, guards, roles, configuration CORS finale et filtre global
d'exceptions : prevus pour le brief suivant, comme indique dans l'enonce.
