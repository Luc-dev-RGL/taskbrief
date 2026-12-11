# TaskBrief — API

## Rôle du backend

Le module `api/` constitue le socle backend de TaskBrief. Il fournit :

- un serveur HTTP Express ;
- une connexion PostgreSQL via `pg` ;
- une configuration centralisée et validée au démarrage ;
- un mécanisme de migrations SQL versionnées ;
- un seed initial reproductible ;
- un endpoint de santé qui vérifie réellement la base ;
- une gestion JSON cohérente des erreurs HTTP.

Cette mission M08 ne contient **pas encore** le CRUD des tâches, l'authentification ni les routes métier. Ces éléments appartiennent aux missions suivantes.

## Technologies

- Node.js 22 ;
- Express 5 ;
- PostgreSQL et `pg` ;
- JavaScript natif, sans TypeScript, sans Prisma et sans ORM ;
- Vitest et Supertest ;
- ESLint.

## Prérequis

- Node.js 22 et npm ;
- une base PostgreSQL accessible (PostgreSQL local ou Neon) ;
- pour les tests d'intégration, une base de test dédiée dont le nom se termine par `_test`.

## Installation

Depuis la racine du dépôt :

```bash
cd api
npm install
```

## Configuration

Copier le fichier d'exemple :

```bash
cp .env.example .env
```

Sous PowerShell :

```powershell
Copy-Item .env.example .env
```

Renseigner ensuite les variables :

```text
NODE_ENV=development
PORT=3000
DATABASE_URL=postgresql://utilisateur:mot_de_passe@localhost:5432/taskbrief
CORS_ORIGIN=http://localhost:5173
```

Variables :

| Variable | Obligatoire | Rôle |
|---|---|---|
| `NODE_ENV` | Non, défaut `development` | `development`, `test` ou `production` |
| `PORT` | Non, défaut `3000` | Port HTTP du serveur |
| `DATABASE_URL` | Oui | Chaîne de connexion PostgreSQL |
| `CORS_ORIGIN` | Non, défaut `http://localhost:5173` | Origines autorisées, séparées par des virgules |
| `DATABASE_SSL` | Non | Force SSL hors production avec `true` |

Le serveur refuse de démarrer si la configuration indispensable est invalide. Les valeurs ne sont jamais affichées dans les logs, notamment le mot de passe de la base.

### PostgreSQL local

Créer une base dédiée au développement :

```sql
CREATE DATABASE taskbrief;
```

Puis adapter `DATABASE_URL` avec l'utilisateur et le mot de passe locaux.

### Neon

Utiliser l'URL **poolée** fournie par Neon. En production, le pool active SSL avec vérification du certificat. Ne pas désactiver la vérification TLS en production. Pour une base distante utilisée en développement, `DATABASE_SSL=true` permet de forcer SSL.

## Migrations

Les migrations SQL vivent dans `src/db/migrations/`. Le script :

1. crée la table `schema_migrations` si nécessaire ;
2. liste les fichiers SQL par ordre de nom ;
3. ignore les versions déjà appliquées ;
4. exécute chaque migration dans une transaction ;
5. enregistre la version uniquement après succès.

Appliquer les migrations :

```bash
npm run db:migrate
```

La migration initiale crée :

- `members` ;
- `projects` ;
- `tasks` ;
- la séquence `task_id_seq` ;
- la fonction `next_task_id()` ;
- les index utiles.

La table `schema_migrations` est gérée par le script, pas par une migration métier.

## Seed initial

Le seed reprend fidèlement les données de `web/src/data/tasks.js` : 5 membres, 3 projets et 12 tâches. Il est reproductible grâce à `ON CONFLICT DO NOTHING` et recale la séquence sur le plus grand identifiant présent.

```bash
npm run db:seed
```

Pour enchaîner migration et seed :

```bash
npm run db:setup
```

Après le seed initial, la prochaine tâche peut recevoir `T-013`. La fonction PostgreSQL `next_task_id()` formatte les identifiants `T-001`, `T-002`, etc., sans génération côté frontend.

## Démarrage

```bash
npm run dev
```

Le serveur écoute par défaut sur `http://localhost:3000`.

En production ou pour un démarrage sans surveillance :

```bash
npm start
```

Le serveur ferme le pool PostgreSQL lors d'un arrêt `SIGINT` ou `SIGTERM`.

## Endpoint de santé

```http
GET /api/health
```

Succès :

```json
{
  "status": "ok",
  "database": "connected"
}
```

Base indisponible :

```json
{
  "status": "error",
  "database": "disconnected"
}
```

Le contrôle exécute réellement `SELECT 1` sur PostgreSQL. Il ne se contente pas de vérifier qu'Express est démarré.

## Tests

Tests unitaires et HTTP :

```bash
npm test
```

Les tests de base de données sont exécutés uniquement si `TEST_DATABASE_URL` est fourni. Ils utilisent une base isolée et recréent le schéma `public` avant de lancer les migrations.

Sous PowerShell :

```powershell
$env:TEST_DATABASE_URL='postgresql://utilisateur:mot_de_passe@localhost:5432/taskbrief_test'
npm test
```

Sous Bash :

```bash
TEST_DATABASE_URL='postgresql://utilisateur:mot_de_passe@localhost:5432/taskbrief_test' npm test
```

Par sécurité, le helper de test analyse le nom réel de la base dans le chemin de l’URL et refuse :

- une URL PostgreSQL absente, mal formée ou avec un autre schéma ;
- une URL ciblant `neon.tech` ;
- une base dont le nom, indépendamment des paramètres de connexion, ne se termine pas par `_test`.

Cette validation est effectuée avant toute connexion ou réinitialisation du schéma. Ne jamais pointer `TEST_DATABASE_URL` vers une base de production.

Vérification complète :

```bash
npm run verify
```

`verify` exécute le lint puis les tests. Pour couvrir aussi les tests PostgreSQL, définir `TEST_DATABASE_URL` avant la commande.

## Scripts npm

| Script | Rôle |
|---|---|
| `npm run dev` | Démarre Express avec rechargement |
| `npm start` | Démarre Express en mode normal |
| `npm run lint` | Analyse statique ESLint |
| `npm test` | Exécute les tests Vitest |
| `npm run test:watch` | Tests Vitest en surveillance |
| `npm run db:migrate` | Applique les migrations |
| `npm run db:seed` | Applique le seed |
| `npm run db:setup` | Migration puis seed |
| `npm run verify` | Lint et tests |

## Structure

```text
api/
├── src/
│   ├── app.js
│   ├── server.js
│   ├── config/env.js
│   ├── controllers/health.controller.js
│   ├── db/
│   │   ├── pool.js
│   │   ├── migrator.js
│   │   ├── seeder.js
│   │   ├── migrations/001_init.sql
│   │   └── seed.sql
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── notFound.js
│   └── routes/
│       ├── index.js
│       └── health.routes.js
├── scripts/migrate.js
├── scripts/seed.js
├── test/
└── README.md
```

## Erreurs courantes

**`DATABASE_URL est obligatoire`**

Le fichier `.env` est absent ou la variable n'est pas définie.

**`ECONNREFUSED`**

PostgreSQL n'est pas démarré, le port est incorrect ou l'hôte est inaccessible.

**`password authentication failed`**

Les identifiants de `DATABASE_URL` sont incorrects.

**`PORT déjà utilisé`**

Un autre serveur écoute sur le port choisi. Modifier `PORT` ou arrêter le processus.

**SSL Neon**

Utiliser l'URL poolée Neon et conserver SSL en production. En développement local, `DATABASE_SSL` doit rester absent ou `false` sauf si la base distante l'exige.

**`Les tests base de données sont ignorés`**

Définir `TEST_DATABASE_URL` vers une base dédiée terminée par `_test`.

## Périmètre et sécurité

- Aucune authentification n'est implémentée dans cette mission.
- Les routes métier ne sont pas encore disponibles.
- Ne pas exposer cette API publiquement sans décision d'authentification et de restriction CORS.
- Les requêtes SQL sont paramétrées.
- Les secrets restent dans les variables d'environnement, jamais dans le dépôt.
