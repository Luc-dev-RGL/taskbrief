# TaskBrief — Application Web

Application Web de TaskBrief, construite avec **React** et **Vite**.
Ce module fait partie du monorepo TaskBrief (`web/`, `mobile/`, `api/`, `docs/`).
L'interface actuelle est un **tableau de bord SaaS** dont les tâches
sont persistées dans le navigateur via `localStorage` : aucune API,
aucune base de données, aucun backend.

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
│   ├── App.jsx             # État des tâches + coquille du tableau de bord
│   ├── styles/
│   │   └── global.css      # Design system : variables et styles de base
│   ├── data/
│   │   └── tasks.js        # Données fictives locales (membres, projets, tâches)
│   ├── services/
│   │   └── taskStorage.js  # Persistance localStorage des tâches
│   └── components/
│       ├── icons/Icon.jsx            # Jeu d'icônes SVG interne (aucune dépendance)
│       ├── Sidebar.jsx / .css        # Navigation latérale (menu repliable sur mobile)
│       ├── Header.jsx / .css         # En-tête : bienvenue, recherche, notifications, profil
│       ├── dashboard/
│       │   ├── StatsGrid.jsx / .css  # Grille d'indicateurs synthétiques
│       │   └── StatCard.jsx / .css   # Carte d'indicateur
│       ├── tasks/
│       │   ├── TasksSection.jsx / .css  # Liste des tâches + filtres (statut, priorité, texte)
│       │   ├── TaskRow.jsx / .css       # Ligne de tâche
│       │   └── TaskModal.jsx / .css     # Fenêtre modale de création de tâche
│       └── ui/
│           ├── Badge.jsx / .css      # Pastilles de statut et de priorité
│           └── Avatar.jsx / .css     # Avatars à initiales des membres
└── vite.config.js          # Configuration Vite
```

## Création de tâche

La création d'une tâche est la première fonctionnalité métier du
tableau de bord :

- le bouton « Nouvelle tâche » de la section des tâches ouvre une
  fenêtre modale (`components/tasks/TaskModal.jsx`) ;
- le formulaire reprend le modèle existant de `data/tasks.js` — titre
  obligatoire, description facultative, responsable, date d'échéance,
  priorité et statut initial (défauts : Moyenne, À faire) ;
- le titre est vérifié à la soumission : message d'erreur explicite,
  soumission bloquée et protection anti double-soumission ;
- l'identifiant est calculé d'après la liste en mémoire (T-013,
  T-014…) : aucun compteur codé en dur ;
- la liste des tâches vit dans l'état du composant `App` : la nouvelle
  tâche apparaît aussitôt dans la liste et met à jour les statistiques,
  le compteur « Mes tâches », les filtres et la recherche ;
- les créations sont sauvegardées dans `localStorage` (clé
  `taskbrief.tasks.v1`) et restaurées au rechargement, sans appel
  réseau ni backend.

## Stabilisation de la création (lot CRUD)

La création a fait l'objet d'une passe de vérification et de
consolidation avant l'ajout de la modification et de la suppression :

- **Parcours vérifiés dans le navigateur** : création complète (tous
  champs renseignés), création minimale (titre seul), soumission vide
  bloquée avec message d'erreur, fermeture par Échap et par annulation
  sans effet de bord, compatibilité de la nouvelle tâche avec la
  recherche, les filtres de statut et de priorité, le tri par échéance
  et les compteurs (cartes statistiques, puces de filtre, « Mes
  tâches ») ; rendu vérifié sous 390 px de large, console navigateur
  sans erreur.
- **Gestion du focus** : le focus part du champ titre à l'ouverture et
  revient à l'élément déclencheur à la fermeture, quel que soit le
  chemin de sortie (création réussie, Échap, annulation). L'analyse du
  code a confirmé que la dépendance de l'effet d'ouverture à la prop
  `onClose` reste sans effet à l'usage : aucune évolution du parent
  n'est possible pendant l'ouverture. L'implémentation a été conservée
  et documentée dans le composant.
- **Corrections apportées** : un paragraphe vide n'est plus rendu pour
  une tâche sans description ; la page du tableau de bord ne défile
  plus derrière la fenêtre ouverte ; le titre est borné à 120
  caractères.

## Modification des tâches (lot CRUD)

La fenêtre modale existante est réutilisée pour la modification :

- chaque ligne de tâche porte un bouton de modification (icône crayon,
  libellé accessible « Modifier la tâche T-xxx ») dans un groupe
  d'actions en fin de ligne, destiné aussi à la suppression ;
- la fenêtre s'ouvre pré-remplie avec les valeurs actuelles de la
  tâche (titre, description, responsable, échéance, priorité, statut),
  grâce à la prop `task` et à la conversion `taskToForm` ;
- le mode est dérivé de la présence de la prop : titres, sous-titre
  (rappel de l'identifiant), champ « Statut » et bouton « Enregistrer
  les modifications » s'adaptent, sans créer une seconde fenêtre ;
- à la soumission, l'identifiant et le projet d'origine sont conservés
  tels quels — seuls les champs éditables évoluent — et la tâche est
  remplacée dans l'état de `App` par `handleEditTask` ;
- statistiques, compteur « Mes tâches », puces de filtre, recherche et
  tri se recalculent automatiquement (ils dérivent de la liste) ;
- annulation (bouton ou Échap) laisse la tâche inchangée ; la
  validation du titre obligatoire et la protection anti
  double-soumission s'appliquent comme en création ;
- parcours vérifiés dans le navigateur : préremplissage fidèle,
  modification de tous les champs, conservation de l'identifiant,
  recalcul des compteurs, recherche et tri après modification,
  validation bloquante sur titre vide, fermeture sans effet de bord,
  restitution du focus au bouton d'ouverture, rendu sous 390 px de
  large, console sans erreur.

## Suppression des tâches (lot CRUD)

La suppression passe par une confirmation intégrée, jamais par le
`confirm()` natif du navigateur :

- chaque ligne de tâche porte un bouton corbeille (variante danger du
  groupe d'actions, libellé accessible « Supprimer la tâche T-xxx ») ;
- le clic mémorise la tâche visée et ouvre la primitive
  `components/ui/ConfirmDialog.jsx` : une alertdialog centrée au
  vocabulaire visuel du tableau de bord (voile, carte, pastille
  d'alerte rouge), au-dessus de la fenêtre des tâches si nécessaire ;
- le message rappelle l'identifiant et le titre de la tâche et précise
  que l'action est irréversible ; les libellés sont paramétrables
  (« Annuler » / « Supprimer la tâche ») ;
- confirmer retire la tâche de l'état de `App` par
  `handleDeleteTask` : la liste, les cartes statistiques, le compteur
  « Mes tâches », les puces de filtre et la recherche se recalculent
  seuls ; l'identifiant suivant calculé à la création reste cohérent
  avec la liste restante ;
- annuler (bouton, Échap ou clic sur le voile) ne change rien ; le
  focus part du bouton confirmatoire et revient à l'élément
  déclencheur tant que la ligne existe encore ; le défilement de la
  page est suspendu pendant l'affichage ;
- la nuance `--color-danger-dark` a été ajoutée au design system pour
  l'état de survol du bouton confirmatoire ;
- parcours vérifiés dans le navigateur : affichage de la confirmation
  (titre, message, libellés, focus), annulation par Échap et par
  bouton sans suppression, confirmation de suppression avec mise à
  jour immédiate de la liste et des compteurs, état vide de la liste
  filtrée après suppression, identifiant suivant cohérent (T-013),
  rendu sous 390 px de large, console navigateur sans erreur.

## Persistance des tâches (localStorage)

La source de vérité reste l'état `tasks` de `App.jsx`. La persistance
est isolée dans `src/services/taskStorage.js` :

- `loadTasks(fallbackTasks)` lit la clé `taskbrief.tasks.v1` au montage.
  La clé absente déclenche le premier jeu de 12 tâches fictives ; une
  liste vide sauvegardée (`[]`) est conservée telle quelle ;
- `saveTasks(tasks)` sérialise la liste après chaque évolution, via un
  `useEffect` dépendant de `tasks` : création, modification et
  suppression sont couvertes sans toucher aux handlers CRUD ;
- les données sauvegardées ne sont **jamais** fusionnées avec les
  données fictives, afin qu'une tâche supprimée ne réapparaisse pas ;
- les tâches relues sont validées champ par champ (identifiant unique,
  titre, description, références éventuellement nulles, échéance vide
  ou date calendaire réelle au format `YYYY-MM-DD`, priorité, statut).
  Un JSON corrompu, une structure invalide ou un identifiant dupliqué
  est copié dans `taskbrief.tasks.v1.backup`, puis les tâches fictives
  sont restaurées ;
- un stockage inaccessible ou une écriture impossible (quota, mode
  privé) est signalé dans la console sans bloquer l'application, qui
  continue de fonctionner en mémoire ;
- les membres et projets restent des référentiels statiques de
  `src/data/tasks.js`. Aucune synchronisation multi-onglets n'est
  assurée : la dernière écriture gagne.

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
- **Données** : `src/data/tasks.js` contient les référentiels statiques
  (5 membres, 3 projets) et les 12 tâches fictives servant de premier
  jeu. Les tâches sont ensuite persistées dans `localStorage` ; les
  membres et projets restent en code. Le filtrage s'applique uniquement
  aux données locales — il ne repose sur aucun backend. Les futures
  entités côté `api/` reprendront ces formes.
- **Langue** : l'interface et les commentaires du code sont rédigés en français.
- **Dépendances** : toute nouvelle dépendance doit être justifiée avant
  ajout. Aucune bibliothèque d'icônes ni aucun framework CSS n'est
  utilisé : les icônes sont des SVG inline (`components/icons/Icon.jsx`).
