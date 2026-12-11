// ============================================================
// Données fictives locales (Mission 03 — refonte visuelle).
// Aucune API ni base de données : les membres et projets illustrent
// l'interface, et les 12 tâches servent de premier jeu avant leur
// persistance dans localStorage (voir services/taskStorage.js).
// Les futures entités côté `api/` reprendront ces formes.
// ============================================================

export const members = [
  { id: 'm1', name: 'Luc R.', role: 'Responsable produit' },
  { id: 'm2', name: 'Sarah M.', role: 'Développeuse frontend' },
  { id: 'm3', name: 'Karim B.', role: 'Développeur backend' },
  { id: 'm4', name: 'Émilie D.', role: 'Design produit' },
  { id: 'm5', name: 'Thomas L.', role: 'Qualité et tests' },
];

export const projects = [
  { id: 'p1', name: 'Refonte du module Web' },
  { id: 'p2', name: 'Application mobile' },
  { id: 'p3', name: 'API et base de données' },
];

export const tasks = [
  {
    id: 'T-001',
    title: 'Finaliser la navigation latérale',
    description: 'Ajuster les états actifs et le repli sur mobile de la barre latérale.',
    assigneeId: 'm2',
    projectId: 'p1',
    dueDate: '2026-12-12',
    priority: 'haute',
    status: 'en_cours',
  },
  {
    id: 'T-002',
    title: 'Modéliser le schéma de la base PostgreSQL',
    description: 'Définir les tables utilisateurs, projets et tâches pour la future API.',
    assigneeId: 'm3',
    projectId: 'p3',
    dueDate: '2026-12-08',
    priority: 'urgente',
    status: 'en_retard',
  },
  {
    id: 'T-003',
    title: 'Maquetter le tableau de bord mobile',
    description: 'Décliner le dashboard Web en écrans React Native et Expo.',
    assigneeId: 'm4',
    projectId: 'p2',
    dueDate: '2026-12-15',
    priority: 'moyenne',
    status: 'a_faire',
  },
  {
    id: 'T-004',
    title: 'Refondre la page de connexion',
    description: 'Aligner le formulaire sur la nouvelle charte graphique et les tokens.',
    assigneeId: 'm2',
    projectId: 'p1',
    dueDate: '2026-12-09',
    priority: 'haute',
    status: 'en_retard',
  },
  {
    id: 'T-005',
    title: 'Préparer les tests d’intégration de l’API',
    description: 'Couvrir les futurs endpoints tâches, projets et membres.',
    assigneeId: 'm5',
    projectId: 'p3',
    dueDate: '2026-12-18',
    priority: 'haute',
    status: 'a_faire',
  },
  {
    id: 'T-006',
    title: 'Intégrer les cartes statistiques',
    description: 'Indicateurs synthétiques calculés à partir des données locales.',
    assigneeId: 'm1',
    projectId: 'p1',
    dueDate: '2026-12-11',
    priority: 'moyenne',
    status: 'terminee',
  },
  {
    id: 'T-007',
    title: 'Configurer le déploiement Vercel de l’API',
    description: 'Variables d’environnement et connexion à la base Neon.',
    assigneeId: 'm3',
    projectId: 'p3',
    dueDate: '2026-12-20',
    priority: 'basse',
    status: 'a_faire',
  },
  {
    id: 'T-008',
    title: 'Auditer l’accessibilité du module Web',
    description: 'Vérifier contrastes, focus clavier et libellés ARIA du dashboard.',
    assigneeId: 'm1',
    projectId: 'p1',
    dueDate: '2026-12-22',
    priority: 'basse',
    status: 'a_faire',
  },
  {
    id: 'T-009',
    title: 'Étudier les notifications push mobiles',
    description: 'Faisabilité avec Expo et arbitrage avec l’équipe produit.',
    assigneeId: 'm5',
    projectId: 'p2',
    dueDate: '2026-12-19',
    priority: 'moyenne',
    status: 'a_faire',
  },
  {
    id: 'T-010',
    title: 'Rédiger la documentation de l’API REST',
    description: 'Décrire les routes et les formats d’échange attendus.',
    assigneeId: 'm3',
    projectId: 'p3',
    dueDate: '2026-12-16',
    priority: 'moyenne',
    status: 'en_cours',
  },
  {
    id: 'T-011',
    title: 'Définir la charte graphique et les tokens',
    description: 'Palette, typographie, espacements et ombres du design system.',
    assigneeId: 'm4',
    projectId: 'p1',
    dueDate: '2026-12-10',
    priority: 'moyenne',
    status: 'terminee',
  },
  {
    id: 'T-012',
    title: 'Valider le parcours utilisateur',
    description: 'Revue des écrans clés avec l’équipe produit avant le sprint.',
    assigneeId: 'm1',
    projectId: 'p1',
    dueDate: '2026-12-05',
    priority: 'haute',
    status: 'terminee',
  },
];
