INSERT INTO members (id, name, role) VALUES
  ('m1', 'Luc R.', 'Responsable produit'),
  ('m2', 'Sarah M.', 'Développeuse frontend'),
  ('m3', 'Karim B.', 'Développeur backend'),
  ('m4', 'Émilie D.', 'Design produit'),
  ('m5', 'Thomas L.', 'Qualité et tests')
ON CONFLICT (id) DO NOTHING;

INSERT INTO projects (id, name) VALUES
  ('p1', 'Refonte du module Web'),
  ('p2', 'Application mobile'),
  ('p3', 'API et base de données')
ON CONFLICT (id) DO NOTHING;

INSERT INTO tasks (
  id,
  title,
  description,
  assignee_id,
  project_id,
  due_date,
  priority,
  status
) VALUES
  (
    'T-001',
    'Finaliser la navigation latérale',
    'Ajuster les états actifs et le repli sur mobile de la barre latérale.',
    'm2',
    'p1',
    '2026-12-12',
    'haute',
    'en_cours'
  ),
  (
    'T-002',
    'Modéliser le schéma de la base PostgreSQL',
    'Définir les tables utilisateurs, projets et tâches pour la future API.',
    'm3',
    'p3',
    '2026-12-08',
    'urgente',
    'en_retard'
  ),
  (
    'T-003',
    'Maquetter le tableau de bord mobile',
    'Décliner le dashboard Web en écrans React Native et Expo.',
    'm4',
    'p2',
    '2026-12-15',
    'moyenne',
    'a_faire'
  ),
  (
    'T-004',
    'Refondre la page de connexion',
    'Aligner le formulaire sur la nouvelle charte graphique et les tokens.',
    'm2',
    'p1',
    '2026-12-09',
    'haute',
    'en_retard'
  ),
  (
    'T-005',
    'Préparer les tests d’intégration de l’API',
    'Couvrir les futurs endpoints tâches, projets et membres.',
    'm5',
    'p3',
    '2026-12-18',
    'haute',
    'a_faire'
  ),
  (
    'T-006',
    'Intégrer les cartes statistiques',
    'Indicateurs synthétiques calculés à partir des données locales.',
    'm1',
    'p1',
    '2026-12-11',
    'moyenne',
    'terminee'
  ),
  (
    'T-007',
    'Configurer le déploiement Vercel de l’API',
    'Variables d’environnement et connexion à la base Neon.',
    'm3',
    'p3',
    '2026-12-20',
    'basse',
    'a_faire'
  ),
  (
    'T-008',
    'Auditer l’accessibilité du module Web',
    'Vérifier contrastes, focus clavier et libellés ARIA du dashboard.',
    'm1',
    'p1',
    '2026-12-22',
    'basse',
    'a_faire'
  ),
  (
    'T-009',
    'Étudier les notifications push mobiles',
    'Faisabilité avec Expo et arbitrage avec l’équipe produit.',
    'm5',
    'p2',
    '2026-12-19',
    'moyenne',
    'a_faire'
  ),
  (
    'T-010',
    'Rédiger la documentation de l’API REST',
    'Décrire les routes et les formats d’échange attendus.',
    'm3',
    'p3',
    '2026-12-16',
    'moyenne',
    'en_cours'
  ),
  (
    'T-011',
    'Définir la charte graphique et les tokens',
    'Palette, typographie, espacements et ombres du design system.',
    'm4',
    'p1',
    '2026-12-10',
    'moyenne',
    'terminee'
  ),
  (
    'T-012',
    'Valider le parcours utilisateur',
    'Revue des écrans clés avec l’équipe produit avant le sprint.',
    'm1',
    'p1',
    '2026-12-05',
    'haute',
    'terminee'
  )
ON CONFLICT (id) DO NOTHING;

SELECT setval(
  'task_id_seq',
  GREATEST(
    (SELECT COALESCE(MAX(substring(id FROM 3)::BIGINT), 0) FROM tasks),
    12
  ),
  true
);
