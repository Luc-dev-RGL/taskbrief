# TaskBrief

**TaskBrief** est une application de gestion de tâches conçue pour aider une équipe à structurer son travail, clarifier les responsabilités et suivre l'avancement de ses activités.

Le projet évolue progressivement d'un prototype JavaScript vers une application web construite avec **React** et **Vite**, avec une attention portée à la qualité du code, aux tests, à l'accessibilité et à l'automatisation.

---

## Aperçu du projet

TaskBrief vise à centraliser les informations essentielles d'une tâche :

- son intitulé et sa description ;
- la personne responsable ;
- sa date d'échéance ;
- son niveau de priorité ;
- son statut d'avancement.

L'objectif est de rendre le suivi du travail plus lisible et de limiter les informations dispersées.

## Fonctionnalités disponibles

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

**À connaître :** cette version est un frontend autonome. Les données sont enregistrées dans le navigateur utilisé. Il n'y a pas encore d'API, de base de données distante, d'authentification ni de synchronisation entre plusieurs utilisateurs ou appareils.

## Technologies

| Technologie | Utilisation |
|---|---|
| React | Construction de l'interface |
| Vite | Serveur de développement et build |
| JavaScript | Logique applicative |
| CSS | Styles et interface responsive |
| localStorage | Persistance locale des tâches |
| Vitest et Testing Library | Tests unitaires et de composants |
| Playwright | Tests de bout en bout (E2E) |
| ESLint | Analyse statique du code |
| Git et GitHub | Gestion du code source et collaboration |
| GitHub Actions | Intégration continue |

## Structure du dépôt

```text
taskbrief/
├── index.html                 # Prototype initial en HTML
├── css/                       # Styles du prototype initial
├── js/                        # JavaScript du prototype initial
├── web/                       # Application Web React + Vite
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
└── .github/
    └── workflows/
        └── web-ci.yml         # Vérifications automatiques
```

Le prototype initial est conservé à la racine du dépôt. Le développement courant de l'application se fait dans le dossier `web/`.

## Prérequis

- Node.js **22.12 ou supérieur** ;
- npm ;
- Git.

## Installation et lancement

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

Vite affiche dans le terminal l'adresse locale à ouvrir dans le navigateur (par défaut : `http://localhost:5173`).

## Tests et qualité du code

Depuis le dossier `web/`, les principales commandes sont :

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

La vérification complète peut ensuite être lancée avec :

```bash
npm run verify
```

## Intégration continue

Le workflow GitHub Actions situé dans `.github/workflows/web-ci.yml` vérifie automatiquement le module Web lors des événements configurés sur le dépôt.

Il exécute deux travaux :

1. **Lint, tests unitaires et build** ;
2. **Parcours E2E Playwright** sur Chromium.

Cette automatisation permet de détecter les régressions avant l'intégration des changements dans la branche principale.

## Documentation du module Web

Le fichier [web/README.md](web/README.md) contient la documentation technique détaillée : organisation du code, fonctionnement du CRUD, persistance locale, tests, règles de qualité, CI et procédure de déploiement.

## Évolutions envisagées

Les prochaines évolutions seront réalisées par étapes, après validation des fondations existantes :

- conception et développement d'une API backend ;
- intégration d'une base de données PostgreSQL ;
- authentification et gestion des utilisateurs ;
- gestion des projets et des membres ;
- collaboration et synchronisation des tâches ;
- étude d'une application mobile.

Ces éléments sont des perspectives : ils ne sont pas encore disponibles dans la version actuelle.

## État du projet

**État :** application Web frontend fonctionnelle, avec persistance locale, tests automatisés et intégration continue.

TaskBrief est développé de manière incrémentale : chaque évolution doit être documentée, testée et validée avant de servir de fondation à la suivante.

---

*TaskBrief — Structurer le travail, clarifier les objectifs et mieux suivre les tâches.*
