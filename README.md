# TaskBrief

**TaskBrief** est une application web de gestion de tâches destinée à faciliter l'organisation du travail, la clarification des responsabilités et le suivi des activités au sein d'une équipe.

## Présentation

Dans un projet individuel ou collectif, les demandes de travail peuvent parfois manquer de précision : objectifs mal définis, responsabilités peu claires, délais difficiles à suivre ou informations dispersées.

TaskBrief vise à répondre à ces difficultés en proposant un espace simple pour formaliser les tâches et suivre leur évolution.

## Fonctionnalités actuelles

- Création de tâches.
- Ajout d'une description.
- Attribution d'un responsable.
- Définition d'une date limite.
- Définition d'un niveau de priorité.
- Validation des champs obligatoires.
- Affichage dynamique des tâches.
- Modification des tâches existantes.
- Suppression des tâches.
- Réinitialisation automatique du formulaire.

## Technologies utilisées

| Technologie | Utilisation |
|---|---|
| HTML5 | Structure de l'application |
| CSS3 | Mise en forme et présentation |
| JavaScript | Fonctionnalités et interactions |
| Git | Gestion des versions |
| GitHub | Hébergement du code source |

## Structure du projet

```text
taskbrief/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── app.js
└── README.md
```

## Installation et lancement

### 1. Cloner le dépôt

```bash
git clone https://github.com/Luc-dev-RGL/taskbrief.git
```

### 2. Accéder au dossier

```bash
cd taskbrief
```

### 3. Lancer l'application

Ouvrir le fichier `index.html` directement dans un navigateur.

Il est également possible d'utiliser l'extension Live Server de Visual Studio Code.

## Limites actuelles

TaskBrief est actuellement un prototype frontend.

- Les tâches ne sont pas encore conservées après le rechargement de la page.
- Aucune base de données n'est intégrée.
- Aucun système d'authentification n'est disponible.
- La collaboration entre plusieurs utilisateurs n'est pas encore implémentée.

## Évolutions envisagées

- Sauvegarde des tâches avec localStorage.
- Gestion du statut des tâches.
- Filtrage et recherche.
- Amélioration de l'interface utilisateur.
- Développement d'un backend.
- Intégration d'une base de données.
- Gestion des utilisateurs.
- Collaboration entre membres d'une équipe.

## État du projet

**Version :** V1 — Prototype frontend en développement.

TaskBrief évolue progressivement à travers l'ajout, le test et l'amélioration de fonctionnalités.

---

*TaskBrief — Structurer le travail, clarifier les objectifs et mieux suivre les tâches.*