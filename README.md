# TaskBrief

**TaskBrief** est une application de gestion de tâches conçue pour aider une équipe à structurer son travail, clarifier les responsabilités et suivre l'avancement de ses activités.

Le projet s'est construit par étapes : un prototype JavaScript initial, puis un frontend React + Vite fonctionnel, désormais accompagné d'un socle backend Express + PostgreSQL. Chaque étape est documentée, testée et validée avant de servir de fondation à la suivante.

---

## Aperçu du projet

TaskBrief vise à centraliser les informations essentielles d'une tâche :

- son intitulé et sa description ;
- la personne responsable ;
- sa date d'échéance ;
- son niveau de priorité ;
- son statut d'avancement.

L'objectif est de rendre le suivi du travail plus lisible et de limiter les informations dispersées.

## Architecture actuelle

Le dépôt contient trois parties :

| Partie | Emplacement | Rôle | État |
|---|---|---|---|
| Prototype historique | `prototype/` | première maquette HTML/JavaScript | archivé comme référence, figé |
| Frontend | `web/` | application React + Vite (tableau de bord) | cœur du développement courant |
| Backend | `api/` | socle Express 5 + PostgreSQL | socle posé, routes métier à venir |

Le prototype initial est archivé dans le dossier `prototype/` du dépôt. Le développement de l'application se fait dans `web/` et `api/`.

### Frontend (`web/`)

Application **React 19** construite avec **Vite**, servie en JavaScript natif (aucun TypeScript). Elle affiche un tableau de bord de type SaaS avec :

- des indicateurs statistiques ;
- une liste de tâches avec recherche, filtres et tri ;
- un formulaire modale pour créer et modifier des tâches ;
- une confirmation intégrée pour la suppression ;
- une persistance des tâches dans le navigateur via `localStorage`.

Le frontend est aujourd'hui **autonome** : les données vivent dans le navigateur utilisé. Il n'appelle pas encore l'API.

### Backend (`api/`)

Socle backend mis en place pour préparer la persistance partagée :

- serveur HTTP **Express 5** avec Helmet, CORS et parsing JSON ;
- connexion **PostgreSQL** via le driver `pg` ;
- configuration centralisée, validée au démarrage, jamais affichée dans les logs ;
- migrations SQL versionnées (tables `members`, `projects`, `tasks`) ;
- seed initial reproductible (5 membres, 3 projets, 12 tâches) ;
- endpoint de santé vérifiant réellement la base ;
- gestion JSON cohérente des erreurs HTTP.

L'API ne propose pas encore de routes métier : ni CRUD des tâches, ni authentification. Le frontend ne la consomme pas encore.

## Fonctionnalités disponibles

### Tableau de bord (frontend)

Le module Web comprend actuellement :

- un tableau de bord avec indicateurs synthétiques ;
- une liste de tâches avec recherche, filtres et tri ;
- la création, la modification et la suppression de tâches ;
- la validation des champs du formulaire ;
- la mise à jour automatique des compteurs et statistiques ;
- la persistance des tâches dans le navigateur avec `localStorage` ;
- la restauration des données après rechargement ;
- une interface responsive avec navigation adaptée aux petits écrans ;
- des fenêtres modales avec gestion du focus et navigation au clavier.

**À noter :** cette version du frontend est autonome. Les données sont enregistrées dans le navigateur utilisé : aucune synchronisation entre plusieurs utilisateurs, plusieurs appareils ou plusieurs onglets n'est assurée.

### Socle backend (`api/`)

- un endpoint de santé `GET /api/health` qui exécute réellement `SELECT 1` sur PostgreSQL ;
- les migrations et le seed applicables à toute base PostgreSQL locale ou distante (Neon) ;
- des tests unitaires et HTTP, complétés par des tests d'intégration PostgreSQL lorsqu'une base de test est fournie.

**À noter :** l'API n'expose pas encore le CRUD des tâches ni l'authentification. Elle n'est pas destinée à être exposée publiquement en l'état.

## Technologies

| Technologie | Côté | Utilisation |
|---|---|---|
| React 19 | Frontend | Construction de l'interface |
| Vite | Frontend | Serveur de développement et build |
| JavaScript | Frontend et backend | Logique applicative (sans TypeScript) |
| CSS | Frontend | Styles et interface responsive |
| localStorage | Frontend | Persistance locale des tâches |
| Vitest et Testing Library | Frontend et backend | Tests unitaires et de composants |
| Playwright | Frontend | Tests de bout en bout (E2E) |
| ESLint | Frontend et backend | Analyse statique du code |
| Express 5 | Backend | Serveur HTTP |
| Helmet et CORS | Backend | En-têtes de sécurité et origines autorisées |
| PostgreSQL et `pg` | Backend | Base de données et driver de connexion |
| dotenv | Backend | Chargement des variables d'environnement |
| Supertest | Backend | Tests HTTP |
| Git et GitHub | Les deux | Gestion du code source et collaboration |
| GitHub Actions | Frontend et backend | Intégration continue (workflows distincts `web-ci.yml` et `api-ci.yml`) |

## Structure du dépôt

```text
taskbrief/
├── prototype/                   # Prototype historique archivé et figé
│   ├── index.html               # Point d'entrée du prototype
│   ├── css/
│   │   └── style.css            # Styles du prototype
│   ├── js/
│   │   └── app.js               # JavaScript du prototype
│   └── README.md                # Documentation du prototype archivé
├── web/                       # Application frontend React + Vite
│   ├── public/
│   ├── src/
│   │   ├── components/        # Composants de l'interface
│   │   ├── data/              # Données locales de démonstration
│   │   ├── hooks/             # Hooks React réutilisables
│   │   ├── services/          # Persistance localStorage
│   │   └── styles/
│   ├── e2e/                   # Scénarios Playwright
│   ├── eslint.config.js
│   ├── package.json
│   └── README.md              # Documentation détaillée du module Web
├── api/                       # Socle backend Express 5 + PostgreSQL
│   ├── scripts/               # Scripts de migration et de seed
│   ├── src/
│   │   ├── config/            # Configuration validée au démarrage
│   │   ├── controllers/
│   │   ├── db/                # Pool PostgreSQL, migrations SQL, seed
│   │   ├── middleware/        # Gestion des erreurs et routes inconnues
│   │   └── routes/
│   ├── test/                  # Tests unitaires, HTTP et base de données
│   ├── .env.example           # Modèle de configuration
│   └── README.md              # Documentation détaillée du module API
└── .github/
    └── workflows/
        ├── web-ci.yml         # Vérifications automatiques du frontend
        └── api-ci.yml         # Vérifications automatiques du backend (Node 22 + service PostgreSQL)
```

## Prérequis

- Node.js **22.12 ou supérieur** ;
- npm ;
- Git ;
- une base **PostgreSQL** accessible (locale ou distante) pour le backend uniquement.

## Installation et lancement du frontend

### 1. Cloner le dépôt

```bash
git clone https://github.com/Luc-dev-RGL/taskbrief.git
cd taskbrief
```

### 2. Installer les dépendances du module Web

```bash
cd web
npm install
```

### 3. Démarrer le serveur de développement

```bash
npm run dev
```

Vite affiche dans le terminal l'adresse locale à ouvrir dans le navigateur (par défaut : `http://localhost:5173`). Aucune variable d'environnement n'est nécessaire : les tâches sont stockées dans le `localStorage` du navigateur.

## Installation et lancement du backend

### 1. Installer les dépendances

```bash
cd api
npm install
```

### 2. Configurer l'environnement

```bash
cp .env.example .env
```

Renseigner au minimum `DATABASE_URL` (voir la section suivante).

### 3. Préparer la base de données

Créer une base dédiée au développement, par exemple sur un PostgreSQL local :

```sql
CREATE DATABASE taskbrief;
```

Puis appliquer les migrations et le seed :

```bash
npm run db:setup
```

### 4. Démarrer le serveur

```bash
npm run dev
```

Le serveur écoute par défaut sur `http://localhost:3000`. Vérifier la connexion à la base :

```bash
curl http://localhost:3000/api/health
# {"status":"ok","database":"connected"}
```

## Configuration PostgreSQL et variables d'environnement

Les variables du backend sont définies dans `api/.env` (copié depuis `api/.env.example`) :

| Variable | Obligatoire | Défaut | Rôle |
|---|---|---|---|
| `NODE_ENV` | Non | `development` | `development`, `test` ou `production` |
| `PORT` | Non | `3000` | Port HTTP du serveur |
| `DATABASE_URL` | **Oui** | — | Chaîne de connexion PostgreSQL |
| `CORS_ORIGIN` | Non | `http://localhost:5173` | Origines autorisées, séparées par des virgules |
| `DATABASE_SSL` | Non | — | Force SSL hors production avec `true` |

Détails de configuration :

- **PostgreSQL local** : créer une base (ex. `CREATE DATABASE taskbrief;`) puis adapter `DATABASE_URL` avec l'utilisateur et le mot de passe locaux ;
- **Neon** : utiliser l'URL **poolée** fournie par le tableau de bord ; SSL est actif par défaut en production et `DATABASE_SSL=true` permet de le forcer hors production ;
- **Base de test** : les tests d'intégration PostgreSQL nécessitent une base dédiée dont le nom se termine par `_test`, renseignée dans `TEST_DATABASE_URL`. Le serveur refuse de démarrer si la configuration indispensable est invalide.

## Tests et vérification du code

### Frontend (depuis le dossier `web/`)

| Commande | Description |
|---|---|
| `npm run lint` | Analyse statique avec ESLint |
| `npm run test:run` | Exécution des tests unitaires et de composants |
| `npm run test:e2e` | Exécution des parcours E2E avec Playwright |
| `npm run build` | Génération du build de production |
| `npm run verify` | Exécution complète : lint, tests, build et E2E |

Pour exécuter les tests E2E pour la première fois, installer Chromium :

```bash
npx playwright install chromium
```

### Backend (depuis le dossier `api/`)

| Commande | Description |
|---|---|
| `npm run lint` | Analyse statique avec ESLint |
| `npm test` | Tests unitaires et HTTP (Vitest) |
| `npm run db:migrate` | Applique les migrations SQL |
| `npm run db:seed` | Applique le seed initial |
| `npm run db:setup` | Migration puis seed |
| `npm run verify` | Lint puis tests |

Les tests d'intégration PostgreSQL sont exécutés uniquement si `TEST_DATABASE_URL` pointe vers une base de test dédiée (nom terminé par `_test`) ; sinon ils sont ignorés automatiquement. En intégration continue, le workflow `api-ci.yml` fournit automatiquement cette variable via un service PostgreSQL temporaire (voir la section suivante).

## Intégration continue

Le projet dispose de **deux workflows GitHub Actions distincts**, déclenchés automatiquement selon le périmètre modifié :

| Workflow | Fichier | Déclencheurs | Périmètre analysé |
|---|---|---|---|
| Frontend | `.github/workflows/web-ci.yml` | push sur `master`, pull requests | `web/**` et le workflow lui-même |
| Backend | `.github/workflows/api-ci.yml` | push sur `master`, pull requests, lancement manuel | `api/**` et le workflow lui-même |

Le workflow frontend exécute deux travaux :

1. **Lint, tests unitaires et build** ;
2. **Parcours E2E Playwright** sur Chromium.

Le workflow backend exécute, avec Node.js 22 :

1. l'installation des dépendances avec `npm ci` (cache npm sur `api/package-lock.json`) ;
2. une vérification explicite de la disponibilité du service PostgreSQL (requête `SELECT 1`), en complément du contrôle de santé `pg_isready` du service lui-même ;
3. `npm run verify` : ESLint puis tests Vitest (tests unitaires, HTTP et intégration PostgreSQL).

Pour les tests d'intégration, un service PostgreSQL temporaire (`postgres:18-alpine`) est démarré en même temps que le travail : base dédiée `taskbrief_test`, utilisateur et mot de passe fictifs réservés à la CI. La variable `TEST_DATABASE_URL` pointe vers cette base dédiée : les tests PostgreSQL sont réellement exécutés en CI et ne sont jamais ignorés. Aucune base de développement ni aucune base distante réelle n'est utilisée.

Les deux workflows s'exécutent avec des permissions minimales (`contents: read`), annulent les exécutions obsolètes d'une même branche (concurrence) et respectent un délai maximal d'exécution.

## Documentation des modules

- [web/README.md](web/README.md) : organisation du code, fonctionnement du CRUD, persistance locale, tests, règles de qualité, CI et procédure de déploiement du frontend.
- [api/README.md](api/README.md) : configuration PostgreSQL, variables d'environnement, migrations, seed, endpoint de santé, tests et erreurs courantes du backend.

## Feuille de route

Étapes déjà réalisées :

- prototype HTML/JavaScript archivé dans prototype/ ;
- frontend React : tableau de bord, CRUD complet des tâches, persistance `localStorage`, tests (unitaires, composants, E2E) et intégration continue ;
- backend : socle Express 5 + PostgreSQL — serveur, configuration validée, migrations, seed et endpoint de santé ; intégration continue dédiée (`api-ci.yml` : lint, tests unitaires, HTTP et intégration PostgreSQL sur un service PostgreSQL temporaire).

Prochaines évolutions envisagées, par étapes :

- routes métier de l'API : CRUD des tâches sur PostgreSQL ;
- branchement du frontend sur l'API, en remplacement progressif du `localStorage` ;
- authentification et gestion des utilisateurs ;
- gestion des projets et des membres côté application ;
- collaboration et synchronisation des tâches ;
- étude d'une application mobile.

Ces éléments sont des perspectives : seules les étapes réalisées sont décrites comme disponibles dans cette documentation.

## État du projet

**État :** frontend fonctionnel et autonome (persistance navigateur, tests automatisés, CI) ; socle backend opérationnel (santé, migrations, seed, tests automatisés, CI) ; les deux modules ne sont pas encore reliés.

TaskBrief est développé de manière incrémentale : chaque évolution doit être documentée, testée et validée avant de servir de fondation à la suivante.

---

*TaskBrief — Structurer le travail, clarifier les objectifs et mieux suivre les tâches.*
