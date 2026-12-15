# M11.a — Contrat REST de gestion des tâches

| | |
|---|---|
| **Mission** | M11.a — analyse préalable à l'implémentation du CRUD des tâches |
| **Statut** | Proposition soumise à l'approbation du responsable du projet |
| **Périmètre** | Strictement documentaire : aucun code applicatif, aucune migration SQL, aucun workflow CI modifié |
| **Branche** | `docs/m11-api-tasks-contract` |
| **Fichiers de référence** | `api/src/db/migrations/001_init.sql`, `api/src/**`, `api/test/**`, `web/src/**` |

Ce document définit le contrat REST entre le frontend React (`web/`), l'API Express (`api/`) et PostgreSQL, pour la gestion des tâches. Chaque choix est justifié à partir du code existant réellement présent dans le dépôt ; les points qui nécessitent un arbitrage du responsable sont rassemblés en section 9.

---

## 1. État des lieux technique

### 1.1 Schéma SQL — `api/src/db/migrations/001_init.sql`

La migration initiale définit une séquence, une fonction de génération d'identifiants et trois tables.

**Séquence et identifiants**

- `task_id_seq`, démarrée à 13 (`START WITH 13`) ;
- `next_task_id()` retourne `'T-' || lpad(nextval::text, 3, '0')` : format `T-013`, `T-1000` au-delà de 999 ;
- après le seed, `setval` cale la séquence sur 12 : la prochaine tâche créée recevra `T-013` ;
- contrainte sur la colonne `id` : `CHECK (id ~ '^T-[0-9]{3,}$')`.

**Tables**

| Table | Colonnes (extrait exact du SQL) |
|---|---|
| `members` | `id TEXT PRIMARY KEY`, `name TEXT NOT NULL CHECK (btrim(name) <> '')`, `role TEXT NOT NULL CHECK (btrim(role) <> '')`, `created_at`, `updated_at` (TIMESTAMPTZ, défaut `now()`) |
| `projects` | `id TEXT PRIMARY KEY`, `name TEXT NOT NULL CHECK (btrim(name) <> '')`, `created_at`, `updated_at` |
| `tasks` | voir détail ci-dessous |

**Table `tasks` — définition exacte**

| Colonne | Type et contraintes |
|---|---|
| `id` | `TEXT PRIMARY KEY DEFAULT next_task_id() CHECK (id ~ '^T-[0-9]{3,}$')` |
| `title` | `VARCHAR(120) NOT NULL CHECK (btrim(title) <> '')` |
| `description` | `TEXT NOT NULL DEFAULT ''` |
| `assignee_id` | `TEXT REFERENCES members(id) ON DELETE SET NULL` — nullable |
| `project_id` | `TEXT REFERENCES projects(id) ON DELETE SET NULL` — nullable |
| `due_date` | `DATE` — nullable, aucune contrainte CHECK |
| `priority` | `VARCHAR(16) NOT NULL DEFAULT 'moyenne' CHECK (priority IN ('basse', 'moyenne', 'haute', 'urgente'))` |
| `status` | `VARCHAR(16) NOT NULL DEFAULT 'a_faire' CHECK (status IN ('a_faire', 'en_cours', 'terminee', 'en_retard'))` |
| `created_at` | `TIMESTAMPTZ NOT NULL DEFAULT now()` |
| `updated_at` | `TIMESTAMPTZ NOT NULL DEFAULT now()` |

**Index existants** : `tasks_assignee_idx`, `tasks_project_idx`, `tasks_status_idx`, `tasks_due_date_idx (due_date ASC NULLS LAST)`.

**Constat important** : aucun trigger ne met à jour `updated_at`. Toute future requête `UPDATE` devra positionner `updated_at = now()` explicitement, sinon l'horodatage restera figé.

**Constat important** : aucune contrainte ne lie `status = 'en_retard'` à `due_date`. Le seed contient pourtant deux tâches `en_retard` (`T-002`, échéance `2026-12-08` ; `T-004`, échéance `2026-12-09`) : le statut de retard est donc aujourd'hui **purement déclaratif**, sans aucune logique de calcul côté base.

### 1.2 Données initiales — `api/src/db/seed.sql`

- 5 membres (`m1` à `m5`), 3 projets (`p1` à `p3`), 12 tâches (`T-001` à `T-012`) ;
- insertions idempotentes (`ON CONFLICT (id) DO NOTHING`), séquence recalée sur le plus grand identifiant présent ;
- les échéances sont écrites au format `'YYYY-MM-DD'` (ex. `'2026-12-12'`), compatible avec le type `DATE`.

### 1.3 Backend Express — `api/src/**`

| Élément | Comportement observé |
|---|---|
| `app.js` | `helmet()`, `cors({ origin: config.corsOrigins })`, `express.json({ limit: '16kb' })`, montage d'un routeur sous `/api`, puis `notFound` et `errorHandler` |
| `routes/index.js` | `createApiRouter` ne monte qu'un seul routeur : `health` |
| `routes/health.routes.js` + `controllers/health.controller.js` | `GET /api/health` : `SELECT 1` réel ; `200 {status:'ok', database:'connected'}` ou `503 {status:'error', database:'disconnected'}` |
| `middleware/errorHandler.js` | Format unique `{ error: { code, message } }` ; `entity.parse.failed` → `400 INVALID_JSON` ; sinon `error.status` s'il est entier, sinon 500 ; 4xx → `BAD_REQUEST`, 5xx → `INTERNAL_ERROR` |
| `middleware/notFound.js` | `404 {error:{code:'NOT_FOUND', message:'Route introuvable.'}}` |
| `config/env.js` | `DATABASE_URL` obligatoire (protocole `postgres:`/`postgresql:`), `NODE_ENV` borné à `development`/`test`/`production`, `PORT` défaut 3000, `CORS_ORIGIN` défaut `http://localhost:5173`, `DATABASE_SSL` |
| `db/pool.js` | `pg.Pool` : `max: 5`, `idleTimeoutMillis: 30_000`, `connectionTimeoutMillis: 5_000`, SSL en production |
| `db/migrator.js` | table `schema_migrations`, une transaction par fichier SQL |
| `db/seeder.js` | exécute `seed.sql` dans une transaction |

Deux conséquences directes pour le contrat :

1. **Limite de corps à 16 ko** : un dépassement lève `PayloadTooLargeError` (statut 413), que l'`errorHandler` actuel rend sous le code générique `BAD_REQUEST`. Le contrat doit prévoir ce cas pour `POST` et `PATCH`.
2. **L'`errorHandler` accepte toute erreur portant un `status` entier** : la couche métier pourra donc lever des erreurs typées (ex. `400`, `404`) sans modifier le middleware — un point favorable pour l'implémentation.

### 1.4 Conventions de tests — `api/test/**`

- Vitest (`vitest.config.js`) : `include: ['test/**/*.test.js']`, `fileParallelism: false` — les fichiers ne se marchent pas dessus, ce qui autorise des suites partageant la base de test ;
- Tests HTTP : Supertest sur `createApp` avec un **pool mocké** (`{ query: vi.fn() }`) — voir `test/http/health.test.js`. Ce pattern valide la couche HTTP/validation sans base réelle ;
- Tests base de données : exécutés seulement si `TEST_DATABASE_URL` est défini. Le helper `test/helpers/database.js` valide l'URL (refus de `neon.tech`, nom de base obligatoirement suffixé `_test`), puis `resetTestDatabase` recrée le schéma (`DROP SCHEMA public CASCADE`) et rejoue migrations + seed ;
- `schema.test.js` vérifie déjà les codes SQL : `23514` (CHECK : titre vide, priorité/statut hors référentiel, id hors format), `23503` (FK inexistante), `ON DELETE SET NULL`, et `due_date NULL` accepté ;
- sans `TEST_DATABASE_URL`, 22 tests passent et 10 sont ignorés ; avec, 32 tests passent (vérifié lors de la mission M10.b, y compris en CI).

### 1.5 Frontend — `web/src/**`

| Élément | Comportement observé |
|---|---|
| `data/tasks.js` | modèle de référence en **camelCase** : `assigneeId`, `projectId`, `dueDate` ; 12 tâches identiques au seed |
| `services/taskStorage.js` | persistance `localStorage` (`taskbrief.tasks.v1`) ; validation stricte : `id` conforme à `/^T-\d+$/`, `dueDate` = `''` ou `YYYY-MM-DD` avec date réelle (les `2025-02-29` et `2026-04-31` sont refusés), références nulles possibles |
| `TaskModal.jsx` | seul le titre est obligatoire ; **l'identifiant est calculé côté client** (`nextTaskId` = max + 1) ; `projectId` est toujours `null` à la création (aucun champ projet dans le formulaire) ; `dueDate` reste une chaîne, vide si non renseignée |
| `TaskRow.jsx` | `isLate = task.status === 'en_retard'` : le retard est un statut affiché, pas une valeur calculée |
| `TasksSection.jsx` | filtres statut/priorité côté client, tri par `dueDate` croissant avec les tâches sans échéance en fin de liste — reflet exact de l'index `tasks_due_date_idx (NULLS LAST)` |
| `StatsGrid.jsx` | compteurs `terminee`, `en_cours`, `en_retard` calculés à partir du statut |
| `Badge.jsx` | libellés `À faire`, `En cours`, `Terminée`, `En retard` |
| `App.jsx` | état central `tasks` + sauvegarde `localStorage` |
| `package.json` | dépendances : `react`, `react-dom` uniquement — **aucun client HTTP** ; l'intégration future utilisera le `fetch` natif, sans nouvelle dépendance |

### 1.6 Écarts identifiés entre frontend et base (à ne pas présumer)

| Écart | Frontend | PostgreSQL | Conséquence pour le contrat |
|---|---|---|---|
| Nommage des champs | `assigneeId`, `projectId`, `dueDate` | `assignee_id`, `project_id`, `due_date` | définir explicitement le nommage JSON (section 2.2) |
| Échéance absente | chaîne `''` | `NULL` | définir la normalisation `''` → `null` (section 4) |
| Identifiant | calculé côté client (`nextTaskId`) | généré par la séquence (`T-013`…) | l'API doit générer l'`id` et le renvoyer ; le calcul client devra disparaître |
| Format d'`id` | `/^T-\d+$/` (borné par padStart côté création) | `^T-[0-9]{3,}$` (3 chiffres minimum) | le format serveur fait foi |
| Champ projet | non éditable dans la modale (toujours `null` à la création) | colonne réelle avec FK et index | l'API doit accepter `projectId` dès maintenant (seed, futures évolutions UI) |
| Statut `en_retard` | sélectionnable manuellement dans la modale | stocké, aucune règle de calcul | décision métier à arbitrer (section 5) |

---

## 2. Contrat REST proposé

### 2.1 Vue d'ensemble des endpoints

Toutes les routes vivent sous le préfixe `/api` déjà monté par `createApiRouter` (`routes/index.js`). Aucun préfixe supplémentaire n'est nécessaire.

| Méthode | Route | Rôle | Succès |
|---|---|---|---|
| `GET` | `/api/tasks` | Liste des tâches, avec filtres et tri optionnels | `200` |
| `GET` | `/api/tasks/:id` | Détail d'une tâche | `200` |
| `POST` | `/api/tasks` | Création d'une tâche | `201` (+ en-tête `Location`) |
| `PATCH` | `/api/tasks/:id` | Modification partielle d'une tâche | `200` |
| `DELETE` | `/api/tasks/:id` | Suppression d'une tâche | `204` |

Le choix entre `PUT` et `PATCH` est justifié en 2.6.

### 2.2 Convention de nommage JSON

**Recommandation : camelCase dans l'API** (`assigneeId`, `projectId`, `dueDate`, `createdAt`, `updatedAt`), conversion snake_case ↔ camelCase confinée dans la couche d'accès aux données.

Justification :

- le frontend existant manipule déjà ces clés camelCase dans `data/tasks.js`, `taskStorage.js`, `TaskModal.jsx` et `App.jsx` : adopter camelCase évite de réécrire les composants et le modèle ;
- le nommage SQL reste snake_case, conformément à `001_init.sql` — le contrat ne touche pas à la base ;
- la conversion est triviale et localisée (une seule couche), contrairement à une réécriture du frontend.

L'alternative (snake_case partout, cohérence DB/JSON) est listée parmi les décisions à arbitrer (section 9).

### 2.3 Représentation d'une tâche (réponses)

```json
{
  "id": "T-001",
  "title": "Finaliser la navigation latérale",
  "description": "Ajuster les états actifs et le repli sur mobile de la barre latérale.",
  "assigneeId": "m2",
  "projectId": "p1",
  "dueDate": "2026-12-12",
  "priority": "haute",
  "status": "en_cours",
  "createdAt": "2026-12-11T08:30:00.000Z",
  "updatedAt": "2026-12-15T10:00:00.000Z"
}
```

Règles de représentation :

- `assigneeId` et `projectId` : chaîne ou `null` (jamais `''`, jamais omis) ;
- `dueDate` : chaîne `YYYY-MM-DD` ou `null` (jamais `''`, jamais omis) — correspondance directe avec le type `DATE` de PostgreSQL ;
- `createdAt` et `updatedAt` : horodatages ISO 8601 UTC (`toISOString()`), exposés car `TIMESTAMPTZ` ;
- les clés sont toujours présentes, même quand la valeur est `null` : cela simplifie la validation côté client.

### 2.4 Détail par endpoint

#### `GET /api/tasks`

| Aspect | Définition |
|---|---|
| Paramètres de requête (optionnels) | `status` ∈ {`a_faire`, `en_cours`, `terminee`, `en_retard`} ; `priority` ∈ {`basse`, `moyenne`, `haute`, `urgente`} ; `assigneeId` (identifiant de membre) ; `projectId` (identifiant de projet) ; `sort` ∈ {`dueDate`, `priority`, `createdAt`} (défaut `dueDate`) ; `order` ∈ {`asc`, `desc`} (défaut `asc`) |
| Comportement du tri | `dueDate asc` place les tâches sans échéance **en fin de liste** (miroir SQL : `ORDER BY due_date ASC NULLS LAST`), conformément au tri actuel du frontend (`TasksSection.compareDueDates`) |
| Corps de requête | aucun |
| Réponse `200` | `{\"tasks\": [ <tâche>… ], \"total\": <nombre filtré>}` |
| Erreurs possibles | `400 VALIDATION_ERROR` (valeur de filtre hors référentiel, `order` invalide) ; `500 INTERNAL_ERROR` |
| Notes | un filtre sur un `assigneeId`/`projectId` inexistant retourne `200` avec une liste vide (filtre, pas d'erreur) ; la pagination (`limit`/`offset`) est volontairement différée — voir section 9 |

L'enveloppe `{\"tasks\": …, \"total\": …}` est recommandée (et non un tableau nu) pour permettre d'ajouter des métadonnées (pagination, compteurs) sans rupture de contrat ; alternative à arbitrer (section 9).

#### `GET /api/tasks/:id`

| Aspect | Définition |
|---|---|
| Paramètre de chemin | `id` : identifiant de tâche (ex. `T-001`) |
| Réponse `200` | la tâche au format de la section 2.3 |
| Erreurs possibles | `404 NOT_FOUND_TASK` (identifiant inexistant **ou** non conforme au format `T-` + chiffres) ; `500 INTERNAL_ERROR` |
| Notes | un identifiant malformé (`abc`, `X-001`) est traité comme inexistant : `404`, et non `400` — le client ne devrait jamais produire un tel identifiant, et le format fait partie du critère d'existence |

#### `POST /api/tasks`

| Aspect | Définition |
|---|---|
| Corps JSON attendu | `title` (obligatoire) ; `description`, `assigneeId`, `projectId`, `dueDate`, `priority`, `status` (optionnels) ; `id`, `createdAt`, `updatedAt` **ignorés** s'ils sont fournis (générés côté serveur) |
| Comportement | `id` généré par `next_task_id()` (séquence) ; valeurs par défaut appliquées conformément au schéma : `description` → `''`, `priority` → `'moyenne'`, `status` → `'a_faire'`, références → `NULL`, `dueDate` → `NULL` |
| Réponse `201` | la tâche créée au format 2.3 ; en-tête `Location: /api/tasks/T-013` |
| Erreurs possibles | `400 VALIDATION_ERROR` (titre absent/vide/trop long, énumération invalide, date invalide, champ inconnu) ; `400 REFERENCE_NOT_FOUND` (`assigneeId` ou `projectId` inexistant) ; `400 INVALID_JSON` (corps malformé) ; `413` (corps > 16 ko) ; `500 INTERNAL_ERROR` |
| Notes | le conflit d'identifiant ne peut pas se produire (séquence) — voir analyse du `409` en section 6.3 |

#### `PATCH /api/tasks/:id`

| Aspect | Définition |
|---|---|
| Corps JSON attendu | **sous-ensemble** des champs modifiables : `title`, `description`, `assigneeId`, `projectId`, `dueDate`, `priority`, `status` ; `id` ignoré ; fournir au moins un champ modifiable |
| Comportement | seuls les champs présents sont modifiés ; `updated_at` positionné à `now()` dans la même requête `UPDATE` (aucun trigger ne le fait) ; la règle de recalcul du retard s'applique si la décision métier (section 5) le retient |
| Réponse `200` | la tâche complète après modification (format 2.3) |
| Erreurs possibles | `400 VALIDATION_ERROR` (aucun champ modifiable fourni, valeurs invalides, champ inconnu) ; `400 REFERENCE_NOT_FOUND` (référence inexistante) ; `400 INVALID_JSON` ; `404 NOT_FOUND_TASK` (inexistante ou malformée) ; `413` (corps > 16 ko) ; `500 INTERNAL_ERROR` |

#### `DELETE /api/tasks/:id`

| Aspect | Définition |
|---|---|
| Comportement | suppression physique de la ligne |
| Réponse `204` | aucun corps |
| Erreurs possibles | `404 NOT_FOUND_TASK` (inexistante, déjà supprimée ou malformée) ; `500 INTERNAL_ERROR` |
| Notes | un `DELETE` répété sur le même identifiant retourne `404` la seconde fois : la suppression n'est pas idempotente au sens strict, ce qui est le comportement conventionnel de `204` + `404` |

### 2.5 Codes HTTP récapitulés

| Code | Signification | Endpoints concernés |
|---|---|---|
| `200` | succès de lecture ou de modification | `GET`, `PATCH` |
| `201` | création réussie (+ `Location`) | `POST` |
| `204` | suppression réussie, sans corps | `DELETE` |
| `400` | données invalides, JSON malformé, référence inexistante | `POST`, `PATCH`, `GET` (filtres) |
| `404` | tâche inexistante ou route inconnue (`NOT_FOUND` du middleware existant) | `GET/:id`, `PATCH`, `DELETE` |
| `413` | corps dépassant la limite de 16 ko imposée par `express.json` | `POST`, `PATCH` |
| `500` | erreur interne, détails réservés aux journaux serveur | tous |

Le code `409` est analysé en section 6.3 : aucun cas actuel ne le justifie ; il est documenté comme réservé.

### 2.6 Choix entre PUT et PATCH — justification

**Recommandation : `PATCH`.**

- Le cas d'usage dominant observé dans le produit est la **modification partielle** : la modale d'édition actuelle (`TaskModal.jsx`) ne permet de changer que le titre, la description, le responsable, l'échéance, la priorité et le statut, sans toucher au projet ; l'évolution la plus probable côté interface est un changement de statut rapide (cartes de filtre existantes). `PATCH` exprime exactement cette sémantique : « modifier les champs fournis ».
- `PUT` impose de transmettre la représentation complète et de définir le comportement des champs absents (remis à zéro ? conservés ?). Cette ambiguïté est risquée pour un client qui voudrait passer uniquement `status: 'terminee'` : avec `PUT`, il faudrait soit écraser les autres champs, soit réintroduire une sémantique de `PATCH` déguisée.
- `PATCH` ne fragilise pas la cohérence avec les valeurs par défaut du schéma (`priority 'moyenne'`, `status 'a_faire'`) : un champ absent n'est pas réinitialisé.
- La mission ne concerne que les tâches : il n'existe pas de cas de « remplacement complet d'une ressource » dans le périmètre.

Si le responsable préfère la sémantique stricte de remplacement, `PUT` reste possible avec la règle « tous les champs modifiables obligatoires » ; cette alternative est listée en section 9. Implémenter les deux méthodes avec des sémantiques différentes sur la même route est déconseillé à ce stade : cela doublerait la surface de tests pour un gain nul.

---

## 3. Exemples de requêtes et réponses JSON

Les valeurs d'exemple sont issues du seed (`seed.sql`) : membres `m1`–`m5`, projets `p1`–`p3`, séquence positionnée sur 12 (prochain identifiant `T-013`).

### 3.1 Liste — `GET /api/tasks?status=en_retard`

```http
GET /api/tasks?status=en_retard HTTP/1.1
Host: localhost:3000
Accept: application/json
```

```json
{
  "tasks": [
    {
      "id": "T-002",
      "title": "Modéliser le schéma de la base PostgreSQL",
      "description": "Définir les tables utilisateurs, projets et tâches pour la future API.",
      "assigneeId": "m3",
      "projectId": "p3",
      "dueDate": "2026-12-08",
      "priority": "urgente",
      "status": "en_retard",
      "createdAt": "2026-12-10T09:00:00.000Z",
      "updatedAt": "2026-12-10T09:00:00.000Z"
    },
    {
      "id": "T-004",
      "title": "Refondre la page de connexion",
      "description": "Aligner le formulaire sur la nouvelle charte graphique et les tokens.",
      "assigneeId": "m2",
      "projectId": "p1",
      "dueDate": "2026-12-09",
      "priority": "haute",
      "status": "en_retard",
      "createdAt": "2026-12-10T09:00:00.000Z",
      "updatedAt": "2026-12-10T09:00:00.000Z"
    }
  ],
  "total": 2
}
```

### 3.2 Détail — `GET /api/tasks/T-001` (succès)

```json
{
  "id": "T-001",
  "title": "Finaliser la navigation latérale",
  "description": "Ajuster les états actifs et le repli sur mobile de la barre latérale.",
  "assigneeId": "m2",
  "projectId": "p1",
  "dueDate": "2026-12-12",
  "priority": "haute",
  "status": "en_cours",
  "createdAt": "2026-12-10T09:00:00.000Z",
  "updatedAt": "2026-12-10T09:00:00.000Z"
}
```

### 3.3 Détail — `GET /api/tasks/T-999` (échec)

```http
GET /api/tasks/T-999 HTTP/1.1
Host: localhost:3000
```

```json
{
  "error": {
    "code": "NOT_FOUND_TASK",
    "message": "La tâche demandée n'existe pas."
  }
}
```

Statut HTTP : `404`.

### 3.4 Création — `POST /api/tasks` (succès minimal)

Le titre seul suffit : toutes les valeurs par défaut du schéma s'appliquent.

```http
POST /api/tasks HTTP/1.1
Host: localhost:3000
Content-Type: application/json
```

```json
{
  "title": "  Préparer la revue de sprint  "
}
```

Réponse `201` (le titre est normalisé sans espaces de début/fin) :

```json
{
  "id": "T-013",
  "title": "Préparer la revue de sprint",
  "description": "",
  "assigneeId": null,
  "projectId": null,
  "dueDate": null,
  "priority": "moyenne",
  "status": "a_faire",
  "createdAt": "2026-12-15T10:15:00.000Z",
  "updatedAt": "2026-12-15T10:15:00.000Z"
}
```

En-tête de réponse : `Location: /api/tasks/T-013`.

### 3.5 Création — `POST /api/tasks` (succès complet)

```json
{
  "title": "Rédiger les tests du CRUD",
  "description": "Couvrir les cas de validation et les références inexistantes.",
  "assigneeId": "m5",
  "projectId": "p3",
  "dueDate": "2026-12-18",
  "priority": "haute",
  "status": "a_faire"
}
```

Réponse `201` : la tâche complète avec `id` généré (`T-014` si la création précédente a eu lieu).

### 3.6 Création — erreurs possibles

Titre vide (uniquement des espaces — refusé comme en base par `CHECK (btrim(title) <> '')`) :

```json
{
  "title": "   "
}
```

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Les données fournies sont invalides.",
    "details": [
      { "field": "title", "rule": "required", "message": "Le titre est obligatoire." }
    ]
  }
}
```

Référence de membre inexistante :

```json
{
  "title": "Rédiger les tests du CRUD",
  "assigneeId": "m99"
}
```

```json
{
  "error": {
    "code": "REFERENCE_NOT_FOUND",
    "message": "Le membre ou le projet référencé n'existe pas.",
    "details": [
      { "field": "assigneeId", "rule": "reference", "message": "Aucun membre avec l'identifiant « m99 »." }
    ]
  }
}
```

Échéance invalide (jour inexistant dans le mois) :

```json
{
  "title": "Rédiger les tests du CRUD",
  "dueDate": "2026-04-31"
}
```

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Les données fournies sont invalides.",
    "details": [
      { "field": "dueDate", "rule": "date", "message": "La date doit être une date réelle au format AAAA-MM-JJ." }
    ]
  }
}
```

Priorité hors référentiel :

```json
{
  "title": "Rédiger les tests du CRUD",
  "priority": "critique"
}
```

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Les données fournies sont invalides.",
    "details": [
      { "field": "priority", "rule": "enum", "message": "La priorité doit être basse, moyenne, haute ou urgente." }
    ]
  }
}
```

Corps JSON malformé (middleware existant) :

```json
{
  "error": {
    "code": "INVALID_JSON",
    "message": "Le corps de la requête doit être un JSON valide."
  }
}
```

### 3.7 Modification — `PATCH /api/tasks/T-013` (succès)

Un seul champ est modifié ; les autres sont préservés.

```http
PATCH /api/tasks/T-013 HTTP/1.1
Host: localhost:3000
Content-Type: application/json
```

```json
{
  "status": "en_cours"
}
```

Réponse `200` :

```json
{
  "id": "T-013",
  "title": "Préparer la revue de sprint",
  "description": "",
  "assigneeId": null,
  "projectId": null,
  "dueDate": null,
  "priority": "moyenne",
  "status": "en_cours",
  "createdAt": "2026-12-15T10:15:00.000Z",
  "updatedAt": "2026-12-15T10:20:00.000Z"
}
```

Remarque : `updatedAt` a avancé alors que `createdAt` est inchangé.

### 3.8 Modification — désactivation d'une référence

Pour retirer un responsable, envoyer explicitement `null` :

```json
{
  "assigneeId": null
}
```

Réponse `200` : la tâche avec `assigneeId: null`. Un corps sans aucun champ modifiable est refusé :

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Les données fournies sont invalides.",
    "details": [
      { "field": "body", "rule": "not_empty", "message": "Aucun champ modifiable n'a été fourni." }
    ]
  }
}
```

### 3.9 Suppression — `DELETE /api/tasks/T-013` (succès puis échec)

```http
DELETE /api/tasks/T-013 HTTP/1.1
Host: localhost:3000
```

Premier appel : `204 No Content`, corps vide. Second appel sur le même identifiant :

```json
{
  "error": {
    "code": "NOT_FOUND_TASK",
    "message": "La tâche demandée n'existe pas."
  }
}
```

Statut HTTP : `404`.

---

## 4. Règles de validation

Toutes les validations sont effectuées côté API avant toute requête SQL : la base garde ses contraintes comme ultime filet de sécurité, mais le client ne doit jamais voir une erreur PostgreSQL brute (voir section 6).

### 4.1 Tableau par champ

| Champ | Obligatoire | Facultatif / défaut | Valeurs autorisées | Longueur | Chaîne vide `\"\"` | Référence inexistante |
|---|---|---|---|---|---|---|
| `title` | **Oui** (`POST`) ; si présent en `PATCH`, mêmes règles | non | chaîne de caractères, non vide après suppression des espaces d'extrémité | 1 à 120 caractères après normalisation (`VARCHAR(120)` + `CHECK (btrim(title) <> '')`) | refusée (`400`) — équivalent à un titre absent | — |
| `description` | non | oui ; défaut `\"\"` (DB `DEFAULT ''`, `NOT NULL`) | texte libre ; `null` et `\"\"` autorisés, tous deux stockés `''` | limite API recommandée : 5 000 caractères (la DB est `TEXT` sans limite — décision à arbitrer, section 9) | autorisée (= aucune description) | — |
| `assigneeId` | non | oui ; défaut `null` | `null`, ou identifiant existant dans `members` (`m1`…`m5` au seed) | identifiant serveur, pas de limite | normalisée en `null` (tolérance d'entrée, cf. 4.2) | `400 REFERENCE_NOT_FOUND` |
| `projectId` | non | oui ; défaut `null` | `null`, ou identifiant existant dans `projects` (`p1`…`p3` au seed) | identifiant serveur | normalisée en `null` | `400 REFERENCE_NOT_FOUND` |
| `dueDate` | non | oui ; défaut `null` | `null`, ou date réelle au format `AAAA-MM-JJ` (cf. 4.3) | exactement 10 caractères | normalisée en `null` | — |
| `priority` | non | oui ; défaut `'moyenne'` (DB `DEFAULT 'moyenne'`) | `basse`, `moyenne`, `haute`, `urgente` (`CHECK` DB) | borne DB `VARCHAR(16)`, non pertinente pour le client | refusée (`400`) : la colonne est `NOT NULL` et l'énumération n'a pas de valeur vide | — |
| `status` | non | oui ; défaut `'a_faire'` (DB `DEFAULT 'a_faire'`) | `a_faire`, `en_cours`, `terminee`, `en_retard` (`CHECK` DB) ; le traitement particulier de `en_retard` dépend de la décision en section 5 | borne DB `VARCHAR(16)` | refusée (`400`) | — |

Règles transversales :

- **Champs non reconnus** : un objet contenant une clé hors de la liste ci-dessus (ex. `\"urgent\": true`) est refusé avec `400 VALIDATION_ERROR` (détail `field: \"urgent\"`, règle `unknown_field`). Justification : ignorer silencieusement une clé mal orthographiée (`priorityy`) masquerait un bug du client ; le coût de ce refus est faible et le message est explicite. Alternative à arbitrer (section 9).
- **Champs serveur** : `id`, `createdAt`, `updatedAt` fournis par le client sont ignorés — jamais recopiés en base. L'`id` est toujours généré par la séquence.
- **Corps absent ou sans champ** : `POST` sans `title` → `400` ; `PATCH` sans aucun champ modifiable → `400`.
- **Normalisation** : les chaînes `title` et `description` sont tronquées de leurs espaces d'extrémité avant validation et stockage (comportement déjà appliqué par `TaskModal.jsx`, aligné sur `btrim` côté base).

### 4.2 Chaînes vides et références : politique adoptée

Le frontend actuel produit `dueDate: ''` et `assigneeId: ''` dans son formulaire (`INITIAL_FORM`, `taskToForm`) avant de les convertir en `null`/`''` à la soumission. Pour éviter les `400` inutiles pendant l'intégration :

- **En entrée**, `\"\"` pour `assigneeId`, `projectId` et `dueDate` est accepté et normalisé en `null` ;
- **En sortie**, l'API n'émet jamais `\"\"` : uniquement des chaînes significatives ou `null`.

Cette tolérance d'entrée, normalisation stricte en sortie, est la recommandation ; une variante strictement symétrique (refus de `\"\"` en entrée) est listée en section 9.

### 4.3 Format des dates échangées avec l'API

- **Format d'échange** : `AAAA-MM-JJ` (ISO 8601, partie date seule), par exemple `\"2026-12-18\"`. C'est le format déjà utilisé par le seed (`'2026-12-12'`), par le stockage local (`taskStorage.isValidDueDate`) et par l'`<input type=\"date\">` HTML de la modale.
- **Stockage** : colonne `due_date` de type `DATE` — PostgreSQL stocke une date **sans heure ni fuseau**. Envoyer `\"2026-12-18T00:00:00Z\"` n'est donc pas admis : le contrat refuse toute composante horaire pour éviter les ambiguïtés de conversion de fuseau.
- **Validation de réalité** : la date doit exister (le 31 avril ou le 29 février d'une année non bissextile sont refusés), comme le fait déjà `taskStorage.js`. Une simple expression régulière ne suffit pas ; la validation doit reconstruire la date (méthode UTC) et comparer les composantes.
- **Sortie** : PostgreSQL renvoie la valeur `DATE` telle quelle ; l'API la sérialise en `AAAA-MM-JJ`. L'horodatage du client `pg` (objet `Date` JS) ne doit pas être utilisé pour sérialiser `due_date`, car l'interprétation de fuseau décalerait la date ; la chaîne renvoyée par PostgreSQL doit être conservée telle quelle.
- **Comparaison temporelle** (règle du retard, section 5) : effectuée en SQL avec `CURRENT_DATE` (date du serveur de base de données). Le fuseau de référence est donc celui du serveur PostgreSQL — point à arbitrer si l'équipe veut figer un fuseau métier (ex. `Europe/Paris`).

### 4.4 Comportement en cas d'identifiant de membre ou de projet inexistant

Deux niveaux de défense :

1. **Pré-validation applicative** : avant l'insertion, l'API vérifie l'existence des références (`SELECT 1 FROM members WHERE id = $1`) et retourne `400 REFERENCE_NOT_FOUND` avec le champ fautif dans `details`. Le message client ne contient jamais le mot « foreign key » ni les tables internes.
2. **Filet de sécurité SQL** : si la pré-validation et l'insertion s'entrecroisent (suppression concurrente d'un membre entre les deux requêtes), la FK lève l'erreur SQLSTATE `23503`. Cette erreur est interceptée et re-mappée sur le même `400 REFERENCE_NOT_FOUND` ; elle ne traverse jamais la réponse HTTP en clair.

`schema.test.js` prouve déjà que la base refuse ces références (`23503`) : le contrat ne change rien à la base, il enveloppe ce comportement.

---

## 5. Règles métier concernant les statuts

### 5.1 Situation actuelle

- Le référentiel de statuts est verrouillé par la contrainte SQL : `CHECK (status IN ('a_faire', 'en_cours', 'terminee', 'en_retard'))` ;
- `en_retard` est un statut **stocké** au même titre que les trois autres : deux tâches du seed l'utilisent (`T-002`, `T-004`) ;
- aucun code, côté base ou côté application, ne calcule ce statut : `TaskRow.jsx` se contente d'afficher (`isLate = task.status === 'en_retard'`), `StatsGrid.jsx` compte les statuts, et `TaskModal.jsx` propose `en_retard` dans la liste déroulante comme un statut ordinaire ;
- l'index `tasks_status_idx` rend les filtres par statut performants, y compris pour `en_retard`.

### 5.2 Les trois approches possibles

**Option 1 — Statut calculé à la lecture, jamais stocké**

Le statut `en_retard` disparaîtrait de la colonne `status` (qui ne porterait plus que `a_faire`, `en_cours`, `terminee`) et serait dérivé au rendu : « échéance dépassée ET tâche non terminée ».

- *Avantages* : le statut ne peut jamais être incohérent avec la date ; aucun rattrapage à programmer ; modèle conceptuellement propre (le retard est une information dérivée, pas un état saisi).
- *Inconvénients* : casse le schéma actuel — nouvelle migration SQL pour réduire le `CHECK` (interdite dans le périmètre de l'implémentation actuelle), perte de compatibilité du seed et de `localStorage` du frontend (des `en_retard` existent déjà), toutes les requêtes de filtrage par statut se complexifient (`WHERE status = 'en_retard'` devient une expression sur `due_date` + `CURRENT_DATE`), l'index `tasks_status_idx` devient moins utile, et le front doit réécrire ses compteurs.
- *Conséquences techniques* : migration + réécriture des requêtes + adaptation frontend ; le plus coûteux des trois.

**Option 2 — Statut entièrement manuel (statu quo)**

L'utilisateur choisit `en_retard` lui-même, comme aujourd'hui dans la modale.

- *Avantages* : aucun code à écrire ; comportement déjà familiarisé dans l'interface.
- *Inconvénients* : la donnée devient vite fausse — une tâche dont l'échéance passe sans écriture ne devient jamais `en_retard` ; les oublis sont certains (nul ne repasse sur toutes les cartes chaque matin) ; le compteur « Tâches en retard » du tableau de bord perdra sa crédibilité, alors qu'il est affiché avec un ton « danger ».
- *Conséquences techniques* : aucune. Mais la règle métier affichée (« Échéances dépassées », texte du `StatCard`) ne serait pas tenue par le système.

**Option 3 — Statut calculé à l'écriture et stocké (hybride)**

À chaque création ou modification de tâche, l'API recalcule et stocke le statut :

- si `dueDate` est renseignée, antérieure au jour courant (`due_date < CURRENT_DATE`) et que le statut demandé n'est pas `terminee` → statut stocké = `en_retard` ;
- si la tâche est marquée `terminee`, elle reste `terminee` quelle que soit son échéance ;
- si l'échéance est repoussée dans le futur ou retirée (`null`) alors que la tâche était `en_retard` → statut stocké ramené à `a_faire` (l'information « en cours » ne peut pas être conservée avec ce modèle — cf. 5.4) ;
- hors écriture, un statut ne change pas tout seul : une tâche créée aujourd'hui avec échéance demain ne deviendra pas `en_retard` le lendemain sans aucune interaction (cf. 5.4).

- *Avantages* : aucune migration (le `CHECK` actuel reste valide) ; le retard est cohérent au moment où l'utilisateur voit la tâche après une écriture ; les filtres SQL `WHERE status = 'en_retard'` et l'index existant continuent de fonctionner tels quels ; le seed reste compatible ; l'implémentation reste triviale (une fonction de normalisation dans la couche d'accès aux données).
- *Inconvénients* : dérive possible entre écritures (le rattrapage automatique au fil du temps n'existe pas) ; le fuseau de référence de `CURRENT_DATE` dépend du serveur de base ; le choix de « retourner à `a_faire` » après repousse d'échéance est une perte d'information sur le statut antérieur.
- *Conséquences techniques* : une fonction pure, testable sans base (calcul du statut effectif) + tests SQL du recalcul ; aucune dépendance nouvelle.

### 5.3 Recommandation

**Recommandation : option 3** (calcul à l'écriture, statut stocké). Elle est la seule des trois qui :

1. n'impose aucune migration SQL ni réécriture du frontend — contraintes explicites du projet (sans ORM, migrations versionnées, frontend fonctionnel à préserver) ;
2. honore la promesse de l'interface actuelle : la carte « Tâches en retard » annonce « Échéances dépassées », ce que l'option 2 ne garantit pas ;
3. préserve l'index `tasks_status_idx` et la simplicité des requêtes.

Cette recommandation est **une proposition** : le choix final, y compris le maintien temporaire de l'option 2 (statu quo) le temps d'intégrer le CRUD, appartient au responsable du projet. La section 9 liste les sous-questions à trancher avec lui (fuseau de référence, statut restauré après repousse, acceptation d'un `en_retard` envoyé manuellement).

### 5.4 Limites assumées de l'option 3 (à porter à la connaissance du responsable)

- **Dérive entre écritures** : sans écriture, une tâche « a_faire » dont l'échéance passe ne bascule pas automatiquement. Deux remèdes possibles dans une mission ultérieure (hors périmètre ici) : un calcul complémentaire à la lecture dans les réponses `GET` (champ dérivé), ou une tâche planifiée de rattrapage. À ce stade, le contrat ne les impose pas.
- **Statut restauré après repousse** : si une tâche `en_retard` voit son échéance repoussée, le statut stocké retourne à `a_faire` (le modèle actuel n'a pas de champ pour « était en cours »). Une variante consisterait à ne restaurer que si l'utilisateur choisit explicitement le nouveau statut dans la même requête ; à arbitrer.
- **Fuseau** : `CURRENT_DATE` dépend du fuseau configuré du serveur PostgreSQL. Pour une équipe entièrement en France et un serveur UTC, la bascule se produit à 1 h du matin (heure de Paris) plutôt qu'à minuit ; acceptable pour un outil interne, à confirmer.

### 5.5 Règle de calcul proposée (précise et testable)

Définition du statut effectif `S(demandé, échéance)` où `échéance` est la valeur stockée et `aujourdhui = CURRENT_DATE` :

| Statut demandé | Échéance | Statut stocké |
|---|---|---|
| `terminee` | (n'importe laquelle, y compris passée) | `terminee` |
| `a_faire` ou `en_cours` | `null` | statut demandé |
| `a_faire` ou `en_cours` | `>= aujourdhui` | statut demandé |
| `a_faire` ou `en_cours` | `< aujourdhui` | `en_retard` |
| `en_retard` | `null` | `a_faire` (normalisation) |
| `en_retard` | `>= aujourdhui` | `a_faire` (normalisation) |
| `en_retard` | `< aujourdhui` | `en_retard` |

La ligne « `en_retard` + échéance passée → `en_retard` » garantit qu'un client qui redonne explicitement `en_retard` obtient bien ce statut ; les deux lignes de normalisation font de `en_retard` un statut effectivement dérivé de la date à chaque écriture, même s'il est fourni manuellement.

---

## 6. Gestion des erreurs

### 6.1 Format JSON uniforme

Le middleware `errorHandler.js` impose déjà `{\"error\": {\"code\": …, \"message\": …}}`. Le contrat **étend ce format** sans le casser : un membre optionnel `details` est ajouté pour la validation par champ.

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Les données fournies sont invalides.",
    "details": [
      { "field": "title", "rule": "required", "message": "Le titre est obligatoire." },
      { "field": "dueDate", "rule": "date", "message": "La date doit être une date réelle au format AAAA-MM-JJ." }
    ]
  }
}
```

- `code` : identifiant machine stable, destiné à la logique du frontend (`switch` sur le code, jamais sur le message) ;
- `message` : phrase en français, destinée à l'affichage direct ;
- `details` : présent uniquement pour `VALIDATION_ERROR` et `REFERENCE_NOT_FOUND` ; tableau vide ou omis pour les autres codes.

### 6.2 Catalogue des codes

| Code | HTTP | Émis par | Cas |
|---|---|---|---|
| `VALIDATION_ERROR` | 400 | validation des payloads et des filtres | champ obligatoire absent, valeur hors référentiel, date invalide, champ inconnu, corps sans champ modifiable |
| `REFERENCE_NOT_FOUND` | 400 | pré-validation + interception SQL | `assigneeId` ou `projectId` inexistant |
| `INVALID_JSON` | 400 | middleware existant (`entity.parse.failed`) | corps non parsable |
| `BAD_REQUEST` | 4xx | middleware existant (repli) | erreurs client non typées, dont `413` (corps > 16 ko) |
| `NOT_FOUND` | 404 | middleware existant | route inconnue (ex. `/api/task`) |
| `NOT_FOUND_TASK` | 404 | routes tâches | tâche inexistante, déjà supprimée ou identifiant malformé |
| `INTERNAL_ERROR` | 500 | middleware existant | erreur non gérée |

Le catalogue reste volontairement court : chaque code doit avoir un consommateur réel côté client.

### 6.3 Le code 409 — analyse et recommandation

Un `409 Conflict` signale un conflit d'état de ressource, pas une donnée invalide. Audit des situations candidates dans le périmètre actuel :

| Situation candidate | Analyse | Verdict |
|---|---|---|
| Doublon d'identifiant à la création | impossible : l'`id` est généré par la séquence PostgreSQL | ne justifie pas `409` |
| Contrainte d'unicité sur le titre | n'existe pas dans `001_init.sql` ; aucune exigence métier exprimée | ne justifie pas `409` aujourd'hui |
| Modification concurrente (perdue/mise à jour) | aucune gestion d'optimistic locking (`ETag`/version) n'existe, et le produit est mono-utilisateur à ce stade | hors périmètre |
| Suppression d'une ressource référencée | les FK des tâches pointent vers `members`/`projects` avec `ON DELETE SET NULL` : il n'y a jamais de blocage | ne justifie pas `409` |

**Recommandation : ne pas implémenter `409` dans la première version.** Le code reste réservé dans le contrat (documenté comme tel) et serait introduit avec la première règle d'unicité ou de verrouillage concurrent qui le nécessitera. Cela évite un code jamais déclenché, non testable.

### 6.4 Ne pas exposer les détails internes de PostgreSQL

Règles à respecter lors de l'implémentation :

1. **Aucune propriété du driver `pg` ne traverse la réponse** : `error.message`, `error.detail`, `error.hint`, `error.constraint`, `error.table`, `error.schema`, `error.code` (SQLSTATE) sont interdits dans les réponses. Ils sont journalisés côté serveur via `logger.error` (le middleware existant logue déjà les 5xx ; les contrôleurs doivent loguer les erreurs SQL mappées).
2. **Mapping explicite des SQLSTATE attendus** : `23514` (CHECK) et `22P02` (représentation invalide — ex. date hors format ayant échappé à la validation) → `400 VALIDATION_ERROR` ; `23503` (FK) → `400 REFERENCE_NOT_FOUND` ; toute autre erreur → `500 INTERNAL_ERROR` générique.
3. **Pré-validation avant SQL** : la grande majorité des erreurs ne doit jamais atteindre PostgreSQL (section 4) ; le mapping ci-dessus est un filet de sécurité.
4. **Aucun contournement par `errorHandler`** : le middleware existant masque déjà les 5xx (`INTERNAL_ERROR`, message générique) ; l'implémentation n'a qu'à ne jamais construire de messages à partir de l'erreur brute.
5. **Les messages 4xx sont rédigés pour l'utilisateur final** : « La date doit être une date réelle au format AAAA-MM-JJ », et non « invalid input syntax for type date ».

---

## 7. Matrice de tests

Organisation retenue, calquée sur les conventions existantes (`test/http/health.test.js` pour Supertest + pool mocké, `test/db/schema.test.js` pour la base réelle derrière `TEST_DATABASE_URL`) :

- `test/http/tasks.http.test.js` — pool **mocké** : statuts HTTP, corps JSON, codes d'erreur, en-têtes ; s'exécute toujours (aucun prérequis) ;
- `test/db/tasks.integration.test.js` — base réelle : SQL effectif, séquence, FK, recalcul du statut ; ignorée sans `TEST_DATABASE_URL`, comme `schema.test.js` ;
- les tests de la suite HTTP s'appuient sur les patterns existants : `createApp` injecté, `vi.fn().mockResolvedValue(...)` pour simuler `pool.query`, assertions sur `response.status` et `response.body`.

Légende colonne « Type » : **H** = suite HTTP (pool mocké) ; **DB** = suite intégration PostgreSQL.

### 7.1 Récupération de la liste

| # | Cas | Méthode | Attendu | Type |
|---|---|---|---|---|
| L1 | Liste complète du seed | `GET /api/tasks` | `200`, `total = 12`, tri `dueDate` asc sans échéance en dernier | H + DB |
| L2 | Filtre `status=en_retard` | `GET /api/tasks?status=en_retard` | `200`, `total = 2` (T-002, T-004) | H + DB |
| L3 | Filtre `priority=urgente` | `GET /api/tasks?priority=urgente` | `200`, seulement des `urgente` | H |
| L4 | Filtre `assigneeId=m2` | `GET /api/tasks?assigneeId=m2` | `200`, seulement des tâches de m2 | H + DB |
| L5 | Filtre sur un membre inexistant | `GET /api/tasks?assigneeId=m99` | `200`, liste vide (filtre, pas d'erreur) | H |
| L6 | Filtre `status=xyz` invalide | `GET /api/tasks?status=xyz` | `400 VALIDATION_ERROR` | H |
| L7 | Tri explicite `sort=dueDate&order=desc` | `GET /api/tasks?sort=dueDate&order=desc` | `200`, ordre inversé, `null` en tête | H + DB |
| L8 | Combinaison de filtres | `GET /api/tasks?status=a_faire&priority=basse` | `200`, conjonction | H |

### 7.2 Récupération d'une tâche

| # | Cas | Méthode | Attendu | Type |
|---|---|---|---|---|
| D1 | Tâche existante | `GET /api/tasks/T-001` | `200`, les 10 clés du format 2.3, `dueDate` en `AAAA-MM-JJ` | H |
| D2 | Tâche inexistante | `GET /api/tasks/T-999` | `404 NOT_FOUND_TASK` | H |
| D3 | Identifiant malformé | `GET /api/tasks/abc` puis `/X-001` | `404 NOT_FOUND_TASK` | H |
| D4 | Sérialisation des `null` | `GET /api/tasks/T-013` (créée sans références) | `assigneeId`, `projectId`, `dueDate` présents à `null`, jamais `\"\"` ni omis | DB |

### 7.3 Création

| # | Cas | Méthode | Attendu | Type |
|---|---|---|---|---|
| C1 | Création minimale (`title` seul) | `POST /api/tasks` | `201`, `id = T-013` (séquence), valeurs par défaut (`moyenne`, `a_faire`, `\"\"`, `null`), en-tête `Location` | H + DB |
| C2 | Création complète | `POST /api/tasks` | `201`, tous les champs fournis restitués | H + DB |
| C3 | Titre avec espaces d'extrémité | `POST /api/tasks` | `201` avec titre normalisé (`btrim` cohérent) | H |
| C4 | Titre absent | `POST /api/tasks` `{}` | `400`, détail `title/required` | H |
| C5 | Titre blanc (`\"   \"`) | `POST /api/tasks` | `400`, détail `title/required` (miroir du `CHECK` DB) | H |
| C6 | Titre de 121 caractères | `POST /api/tasks` | `400`, détail `title/length` | H |
| C7 | Priorité hors référentiel (`critique`) | `POST /api/tasks` | `400`, détail `priority/enum` | H |
| C8 | Statut hors référentiel (`bloquee`) | `POST /api/tasks` | `400`, détail `status/enum` | H |
| C9 | Date irréelle (`2026-04-31`) | `POST /api/tasks` | `400`, détail `dueDate/date` | H |
| C10 | Date hors format (`18/12/2026`, `\"2026-12-18T00:00:00Z\"`) | `POST /api/tasks` | `400`, détail `dueDate/date` | H |
| C11 | `assigneeId: \"m99\"` | `POST /api/tasks` | `400 REFERENCE_NOT_FOUND`, détail `assigneeId/reference` | H + DB |
| C12 | `projectId: \"p99\"` | `POST /api/tasks` | `400 REFERENCE_NOT_FOUND`, détail `projectId/reference` | H + DB |
| C13 | Chaînes vides normalisées (`dueDate: \"\"`, `assigneeId: \"\"`) | `POST /api/tasks` | `201`, stockées `null` | H + DB |
| C14 | Champ inconnu (`urgent: true`) | `POST /api/tasks` | `400`, détail `unknown_field` | H |
| C15 | Champs serveur fournis (`id: \"T-999\"`) | `POST /api/tasks` | `201` avec l'`id` de la séquence (champ ignoré) | H + DB |
| C16 | Corps JSON malformé | `POST /api/tasks` `send('{')` | `400 INVALID_JSON` (middleware existant) | H |
| C17 | Corps dépassant 16 ko | `POST /api/tasks` | `413` (comportement `express.json` documenté) | H |
| C18 | Absence d'en-tête `Content-Type: application/json` | `POST /api/tasks` | `400` (titre non reçu) — pas d'exception interne | H |

### 7.4 Modification

| # | Cas | Méthode | Attendu | Type |
|---|---|---|---|---|
| M1 | Changement de statut seul | `PATCH /api/tasks/T-001` `{status: 'terminee'}` | `200`, autres champs inchangés, `updatedAt` > `createdAt` | H + DB |
| M2 | Titre + priorité | `PATCH /api/tasks/T-001` | `200`, deux champs modifiés | H |
| M3 | Désassignation (`assigneeId: null`) | `PATCH /api/tasks/T-001` | `200`, `assigneeId: null` | H + DB |
| M4 | Repousse d'échéance d'une tâche en retard | `PATCH /api/tasks/T-002` `{dueDate: '2027-01-10'}` | `200`, statut recalculé (`a_faire` selon la règle 5.5) | H + DB |
| M5 | Échéance passée sur tâche non terminée | `PATCH /api/tasks/T-003` `{dueDate: <hier>}` | `200`, statut stocké `en_retard` (règle 5.5) | H + DB |
| M6 | Tâche terminée avec échéance passée | `PATCH /api/tasks/T-003` `{status: 'terminee', dueDate: <hier>}` | `200`, statut reste `terminee` | H + DB |
| M7 | Tâche inexistante | `PATCH /api/tasks/T-999` | `404 NOT_FOUND_TASK` | H |
| M8 | Corps sans champ modifiable | `PATCH /api/tasks/T-001` `{}` | `400`, détail `body/not_empty` | H |
| M9 | Valeur invalide | `PATCH /api/tasks/T-001` `{priority: 'critique'}` | `400` | H |
| M10 | Référence inexistante | `PATCH /api/tasks/T-001` `{assigneeId: 'm99'}` | `400 REFERENCE_NOT_FOUND` | H + DB |
| M11 | Champ inconnu | `PATCH /api/tasks/T-001` `{foo: 1}` | `400`, détail `unknown_field` | H |

### 7.5 Suppression

| # | Cas | Méthode | Attendu | Type |
|---|---|---|---|---|
| S1 | Suppression d'une tâche existante | `DELETE /api/tasks/T-013` | `204`, corps vide | H + DB |
| S2 | Suppression répétée | `DELETE /api/tasks/T-013` (2e appel) | `404 NOT_FOUND_TASK` | H + DB |
| S3 | Suppression d'une tâche inexistante | `DELETE /api/tasks/T-999` | `404 NOT_FOUND_TASK` | H |
| S4 | La séquence ne réutilise pas l'`id` | création après S1 | nouvel `id` > id supprimé (aucun recyclage) | DB |

### 7.6 Références vers membres ou projets inexistants (cas limite SQL)

| # | Cas | Attendu | Type |
|---|---|---|---|
| R1 | FK membre inexistante à l'insertion (elle-même) | SQLSTATE `23503` (déjà couvert par `schema.test.js`) ; via HTTP : `400 REFERENCE_NOT_FOUND` | DB + H |
| R2 | FK projet inexistante à l'insertion | idem | DB + H |
| R3 | Suppression d'un membre assigné (`DELETE FROM members WHERE id='m2'`) | `assignee_id` devient `NULL` sur les tâches liées (`ON DELETE SET NULL`, déjà couvert) ; la lecture HTTP reflète `assigneeId: null` | DB |
| R4 | Course entre pré-validation et insertion (simulée par mock) | `23503` interceptée → `400 REFERENCE_NOT_FOUND`, jamais de fuite SQL | H |

### 7.7 Dates et statuts : cas limites

| # | Cas | Attendu | Type |
|---|---|---|---|
| X1 | Échéance égale à `CURRENT_DATE` | statut demandé conservé (frontière : `due_date < CURRENT_DATE` strict) | DB |
| X2 | Échéance = hier, statut `a_faire` | stocké `en_retard` | DB |
| X3 | `dueDate: null` jamais en retard | `PATCH` d'une tâche `en_retard` avec `dueDate: null` → `a_faire` | H + DB |
| X4 | Date bissextile valide (`2028-02-29`) | `201` acceptée | H |
| X5 | Date non bissextile (`2026-02-29`) | `400` refusée | H |
| X6 | Statut `en_retard` fourni manuellement avec échéance passée | stocké `en_retard` (règle 5.5, ligne 7) | H |
| X7 | Statut `en_retard` fourni avec échéance future | normalisé `a_faire` (règle 5.5) | H |
| X8 | Génération au-delà de trois chiffres (`T-1000`) | déjà couvert par `schema.test.js` ; aucun traitement spécial côté API | DB |
| X9 | Non-régression santé | `GET /api/health` reste `200` avec les nouvelles routes montées | H |

Cette matrice est le point de départ de la mission d'implémentation ; elle est volontairement exhaustive sur la validation. À titre de repère, la base actuelle compte 22 tests exécutés sans `TEST_DATABASE_URL` et 32 avec ; les deux nouvelles suites viendront s'ajouter à ces chiffres.

---

## 8. Fichiers backend à créer ou modifier lors de l'implémentation

Aucun de ces fichiers n'est touché par la présente mission : la liste ci-dessous prépare la mission d'implémentation suivante.

| Fichier | Action | Rôle prévu |
|---|---|---|
| `api/src/routes/tasks.routes.js` | **créer** | déclaration des 5 routes sous `/api/tasks`, transmission au contrôleur ; même style que `health.routes.js` (fabrique `createTasksRouter({ pool, logger })`) |
| `api/src/controllers/tasks.controller.js` | **créer** | orchestration : validation → pré-validation des références → repository → réponses `200`/`201`/`204` ; lancement d'erreurs typées (`status`, code métier) acceptées par l'`errorHandler` existant |
| `api/src/validators/tasks.validator.js` | **créer** | validation et normalisation sans dépendance : trim, énumérations, date réelle `AAAA-MM-JJ` (logique inspirée de `taskStorage.isValidDueDate`, réécrite côté API), construction de `details[]` |
| `api/src/repositories/tasks.repository.js` | **créer** | requêtes SQL paramétrées (aucun ORM, conformément aux contraintes du projet) : `listTasks`, `getTaskById`, `insertTask`, `updateTask` (avec `updated_at = now()`), `deleteTask`, `memberExists`, `projectExists` ; conversion snake_case ↔ camelCase confinée ici ; calcul du statut effectif (règle 5.5) |
| `api/src/routes/index.js` | **modifier** | monter `createTasksRouter` à côté de `createHealthRouter` |
| `api/src/middleware/errorHandler.js` | **à évaluer (modification probablement inutile)** | le middleware existant accepte déjà `error.status` ; si les contrôleurs lancent des erreurs typées, aucune modification n'est requise |
| `api/test/http/tasks.http.test.js` | **créer** | suite H de la matrice (section 7), pool mocké |
| `api/test/db/tasks.integration.test.js` | **créer** | suites DB de la matrice, derrière `TEST_DATABASE_URL` |
| `api/README.md` | **modifier** | documenter les endpoints, remplacer la mention « le CRUD des tâches n'est pas encore disponible » |

Hors périmètre (explicitement non modifiés) : `api/src/db/migrations/**` (aucune migration nécessaire : le schéma actuel suffit au contrat), `api/package.json` (aucune dépendance nouvelle), `web/**` (le frontend n'est pas touché dans cette mission), `.github/workflows/**`.

---

## 9. Décisions nécessitant l'approbation du responsable du projet

Les recommandations techniques ci-dessus sont cohérentes entre elles, mais plusieurs choix ont un impact produit ou une alternative légitime. Ils sont listés ici pour décision explicite avant l'implémentation.

| # | Décision | Recommandation de ce document | Alternative |
|---|---|---|---|
| D1 | **Règle du retard** (section 5) | option 3 : statut calculé à l'écriture et stocké | option 1 (calculé à la lecture, migration nécessaire) ; option 2 (statu quo manuel) |
| D2 | **Fuseau de référence du « aujourd'hui »** | `CURRENT_DATE` du serveur PostgreSQL | fuseau métier figé (ex. `Europe/Paris`) via un calcul explicite |
| D3 | **Statut après repousse d'échéance d'une tâche en retard** | retour à `a_faire` | conservation du statut antérieur (nécessiterait un champ additionnel — donc une migration) |
| D4 | **Nommage JSON** | camelCase (`assigneeId`, `dueDate`…) | snake_case aligné sur la base |
| D5 | **Méthode de modification** | `PATCH` (partiel) | `PUT` (remplacement complet) — ou les deux, déconseillé |
| D6 | **Enveloppe de la liste** | `{\"tasks\": [...], \"total\": n}` | tableau JSON nu |
| D7 | **Tolérance aux chaînes vides en entrée** | `\"\"` accepté pour `assigneeId`, `projectId`, `dueDate`, normalisé en `null` | refus strict de `\"\"` (400) |
| D8 | **Champs inconnus dans le corps** | `400 VALIDATION_ERROR` | ignorance silencieuse |
| D9 | **Limite applicative de `description`** | 5 000 caractères | aucune limite (DB `TEXT`) — en s'appuyant alors sur la limite de corps de 16 ko |
| D10 | **Code `409`** | non implémenté en V1, réservé | introduire un cas concret (ex. verrou d'édition) |
| D11 | **Pagination de `GET /api/tasks`** | différée (volume actuel : 12 tâches + croissance lente) | `limit`/`offset` dès la V1 |

Une fois ces points arbitrés, la mission d'implémentation peut démarrer sans ambiguïté : le contrat (section 2), la validation (section 4), la règle de statut (section 5.5), les erreurs (section 6) et la matrice de tests (section 7) sont alors définitifs.
