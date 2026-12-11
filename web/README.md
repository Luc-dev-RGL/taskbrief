# TaskBrief — Application Web

Application Web de TaskBrief, construite avec **React** et **Vite**.
Ce module fait partie du monorepo TaskBrief (`web/`, `mobile/`, `api/`, `docs/`).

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
│   ├── App.jsx             # Composant racine
│   ├── styles/
│   │   └── global.css      # Variables globales et styles de base
│   └── components/         # Composants de l'interface
│       ├── Header.jsx / .css
│       ├── Hero.jsx / .css
│       ├── Features.jsx / .css
│       └── Footer.jsx / .css
└── vite.config.js          # Configuration Vite
```

## Conventions du module

- **Composants** : un composant = un fichier `.jsx` dans `src/components/`,
  nommé en PascalCase, avec un export par défaut.
- **Styles** : un fichier `.css` par composant, importé par le composant
  lui-même. Les valeurs partagées (couleurs, rayons, ombres, police) sont
  définies comme variables CSS dans `src/styles/global.css` et uniquement là.
- **Langue** : l'interface et les commentaires du code sont rédigés en français.
- **Dépendances** : toute nouvelle dépendance doit être justifiée avant ajout.
