# Comment tester l'API (explique tres simplement)

Imagine que l'API est un **guichet de cinema**. Tu vas d'abord allumer le guichet,
puis lui poser des questions et voir s'il repond correctement.

## Ce dont tu as besoin (une seule fois)

1. Installe **Node.js** (le moteur) et **Docker Desktop** (la boite a base de donnees).
2. Ouvre un terminal dans le dossier `backend` et tape :
   ```bash
   npm install
   ```
   Ca telecharge tous les outils. C'est un peu long la premiere fois. C'est normal.

## Etape 1 — Allumer la base de donnees

La base de donnees, c'est le **grand cahier** ou on ecrit tout.
Depuis le dossier principal du projet, tape :
```bash
docker compose up -d
```
> Avant ca, ouvre l'application **Docker Desktop** et attends qu'elle dise "running".

## Etape 2 — Remplir le cahier avec des exemples

```bash
cd backend
npm run seed
```
Ca ajoute 3 evenements d'exemple (un concert, un match, une piece de theatre).
Tu peux relancer cette commande 100 fois : elle **n'ajoute pas de doublons**. Magique.

## Etape 3 — Allumer le guichet (l'API)

```bash
npm run start:dev
```
Quand tu vois `API demarree sur http://localhost:3000`, c'est pret.

## Etape 4 — Poser des questions au guichet

Ouvre ton navigateur et va sur :
```
http://localhost:3000/docs
```
C'est une page ou tu peux **cliquer** pour tester l'API, sans rien installer d'autre.

Essaie dans l'ordre :

1. **GET /events** -> clique "Try it out" puis "Execute".
   Tu vois la liste des evenements. 
2. **POST /events** -> cree ton propre evenement (remplis le formulaire). 
   - Si tu laisses des cases vides ou tu mets un prix negatif, l'API dit **400**
     ("tu as mal rempli"). C'est voulu, c'est la **validation**.
3. Copie l'`_id` d'un evenement, puis **POST /reservations** -> reserve 2 places.
   Le stock baisse de 2. 
4. Refais une reservation avec **quantity = 999**. L'API repond **409**
   ("pas assez de places"). 
5. **PATCH /reservations/{id}/cancel** -> annule ta reservation. Les places reviennent.
   Si tu annules **deux fois**, l'API dit **409** ("deja annulee").

## Etape 5 — Lancer les tests automatiques

Les tests sont des **robots** qui verifient tout seuls que l'API marche.
```bash
npm test          # tests des regles (rapide)
npm run test:e2e  # tests des vraies requetes HTTP
```
Tout doit afficher **PASS** / vert. Si c'est vert, l'API est en bonne sante.

## Les codes de reponse (le langage du guichet)

| Code | Ca veut dire                                  |
|------|-----------------------------------------------|
| 200  | "OK, voila ta reponse"                        |
| 201  | "OK, j'ai cree ce que tu demandais"           |
| 400  | "Tu as mal rempli / mauvais identifiant"      |
| 404  | "Je ne trouve pas ce que tu cherches"         |
| 409  | "Impossible : plus de place, ou deja annule"  |
