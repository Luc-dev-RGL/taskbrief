# TaskBrief — Application Web

Application Web de TaskBrief, construite avec **React** et **Vite**.
Ce module fait partie du monorepo TaskBrief (`web/`, `mobile/`, `api/`, `docs/`).
L'interface actuelle est un **tableau de bord SaaS** alimenté par des
données fictives locales : aucune API, aucune base de données, aucune
persistance à ce stade.

## Prérequis

- Node.js 22.12 ou supérieur (recommandé : 24)
- npm

## Installation et lancement

```bash
cd web
npm install
npm run dev
```

Le serveur de développement démarre sur http://localhost:5173.

## Scripts disponibles

| Script | Rôle |
|---|---|
| `npm run dev` | Serveur de développement avec rechargement à chaud |
| `npm run build` | Build de production dans `dist/` |
| `npm run preview` | Prévisualisation locale du build de production |

## Organisation du code

```text
web/
├── index.html              # Page HTML unique (point d'entrée Vite)
├── public/
│   └── favicon.svg         # Icône de l'application
├── src/
│   ├── main.jsx            # Point d'entrée React
│   ├── App.jsx             # Coquille du tableau de bord (sidebar + voile mobile)
│   ├── styles/
│   │   └── global.css      # Design system : variables et styles de base
│   ├── data/
│   │   └── tasks.js        # Données fictives locales (membres, projets, tâches)
│   └── components/
│       ├── icons/Icon.jsx            # Jeu d'icônes SVG interne (aucune dépendance)
│       ├── Sidebar.jsx / .css        # Navigation latérale (menu repliable sur mobile)
│       ├── Header.jsx / .css         # En-tête : bienvenue, recherche, notifications, profil
│       ├── dashboard/
│       │   ├── StatsGrid.jsx / .css  # Grille d'indicateurs synthétiques
│       │   └── StatCard.jsx / .css   # Carte d'indicateur
│       ├── tasks/
│       │   ├── TasksSection.jsx / .css  # Liste des tâches + filtres (statut, priorité, texte)
│       │   └── TaskRow.jsx / .css       # Ligne de tâche
│       └── ui/
│           ├── Badge.jsx / .css      # Pastilles de statut et de priorité
│           └── Avatar.jsx / .css     # Avatars à initiales des membres
└── vite.config.js          # Configuration Vite
```

## Conventions du module

- **Composants** : un composant = un fichier `.jsx` nommé en PascalCase
  avec un export par défaut. Les primitives réutilisables vivent dans
  `components/ui/`, les blocs fonctionnels dans leur dossier dédié
  (`dashboard/`, `tasks/`), les icônes dans `components/icons/`.
- **Styles** : un fichier `.css` par composant, importé par le composant
  lui-même ; les classes sont préfixées par le nom du bloc
  (`tasks__toolbar`, `stat-card__value`). Les valeurs partagées
  (couleurs, rayons, ombres, police) sont définies comme variables CSS
  dans `src/styles/global.css` et uniquement là.
- **Responsive** : points de rupture à 1100 px, 900 px, 768 px et 560 px.
  Sous 768 px, la navigation latérale devient un menu repliable qui
  glisse par-dessus un voile ; aucun défilement horizontal ne doit
  apparaître.
- **États visuels** : les statuts (À faire, En cours, Terminée, En retard)
  utilisent des pastilles à point coloré sur fond doux ; les priorités
  (Basse, Moyenne, Haute, Urgente) des teintes chaudes, l'urgence en
  aplat ; chaque ligne de tâche porte une barre latérale de priorité.
- **Données** : `src/data/tasks.js` contient des données fictives
  d'illustration (12 tâches, 5 membres, 3 projets). Le filtrage s'applique
  uniquement à ces données locales — il ne repose sur aucun backend.
  Les futures entités côté `api/` reprendront ces formes.
- **Langue** : l'interface et les commentaires du code sont rédigés en français.
- **Dépendances** : toute nouvelle dépendance doit être justifiée avant
  ajout. Aucune bibliothèque d'icônes ni aucun framework CSS n'est
  utilisé : les icônes sont des SVG inline (`components/icons/Icon.jsx`).
