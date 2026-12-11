import StatCard from './StatCard.jsx';
import './StatsGrid.css';

// Indicateurs synthétiques calculés à partir de la liste réelle des
// tâches en mémoire (prop `tasks`) : total, terminées, en cours et en
// retard. Une création met les compteurs à jour immédiatement.
export default function StatsGrid({ tasks }) {
  const terminees = tasks.filter((task) => task.status === 'terminee').length;
  const enCours = tasks.filter((task) => task.status === 'en_cours').length;
  const enRetard = tasks.filter((task) => task.status === 'en_retard').length;

  const stats = [
    {
      id: 'total',
      icon: 'list',
      tone: 'neutral',
      value: tasks.length,
      label: 'Tâches au total',
      hint: 'Tous projets confondus',
    },
    {
      id: 'terminees',
      icon: 'check-circle',
      tone: 'success',
      value: terminees,
      label: 'Tâches terminées',
      hint: 'Avancement validé',
    },
    {
      id: 'en-cours',
      icon: 'clock',
      tone: 'primary',
      value: enCours,
      label: 'Tâches en cours',
      hint: 'Travaux actuellement actifs',
    },
    {
      id: 'en-retard',
      icon: 'alert',
      tone: 'danger',
      value: enRetard,
      label: 'Tâches en retard',
      hint: 'Échéances dépassées',
    },
  ];

  return (
    <section className="stats" aria-label="Indicateurs clés">
      {stats.map((stat) => (
        <StatCard key={stat.id} {...stat} />
      ))}
    </section>
  );
}
