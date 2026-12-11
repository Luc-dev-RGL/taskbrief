import './Features.css';

// Liste des fonctionnalités présentées sur la page d'accueil.
const FEATURES = [
  {
    title: 'Créer et organiser des tâches',
    description:
      'Formalisez chaque demande de travail avec un titre, une description et une échéance claire.',
  },
  {
    title: 'Attribuer des responsabilités',
    description:
      'Désignez un responsable pour chaque tâche afin de clarifier qui fait quoi dans l’équipe.',
  },
  {
    title: 'Définir des priorités',
    description:
      'Classez les tâches par niveau de priorité pour traiter en premier ce qui compte le plus.',
  },
  {
    title: 'Suivre l’avancement',
    description:
      'Consultez l’état des tâches et retrouvez l’historique des activités de l’équipe.',
  },
];

// Section « Fonctionnalités » : présentation de la vision produit.
export default function Features() {
  return (
    <section className="features" id="fonctionnalites">
      <h2 className="features-title">Ce que TaskBrief apportera à votre équipe</h2>
      <div className="features-grid">
        {FEATURES.map((feature) => (
          <article className="features-card" key={feature.title}>
            <h3 className="features-card-title">{feature.title}</h3>
            <p className="features-card-description">{feature.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
