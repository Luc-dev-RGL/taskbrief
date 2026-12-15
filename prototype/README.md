# TaskBrief — Prototype historique

Ce dossier contient le prototype initial de TaskBrief, archivé à titre de référence historique.

- **Statut :** prototype historique archivé et figé. Il n'est plus l'application principale du dépôt et n'est plus développé.
- **Date de dernière évolution connue :** 2 décembre 2026.
- **Technologies :** HTML, CSS et JavaScript natif, sans dépendance ni étape de compilation.
- **Point d'entrée :** `index.html` — il suffit d'ouvrir ce fichier dans un navigateur (ou de servir le dossier `prototype/` avec un serveur statique) pour le consulter.

## Fonctionnalités

Le prototype permet, entièrement dans le navigateur :

- la création d'une tâche (titre, description, responsable, date limite, priorité) ;
- l'affichage des tâches créées dans la session ;
- la modification d'une tâche existante via le même formulaire ;
- la suppression d'une tâche.

## Limites

- **Aucune persistance :** les tâches sont conservées uniquement en mémoire ; elles disparaissent au rechargement de la page.
- **Aucune connexion à l'API :** le prototype n'appelle ni le backend (`api/`) ni aucun autre service réseau.

## Application actuelle

L'application principale actuelle est le frontend React situé dans `web/` à la racine du dépôt. Le backend correspondant se trouve dans `api/`.
