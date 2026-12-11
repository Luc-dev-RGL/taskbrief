import Icon from './icons/Icon.jsx';
import './Sidebar.css';

// Utilisateur connecté (fictif) : compte auquel « Mes tâches » se réfère.
const CURRENT_USER_ID = 'm1';

// Navigation latérale du tableau de bord.
// Seule la vue d'ensemble est active : les autres entrées sont des
// éléments de navigation visuelle, sans fonctionnalité opérationnelle.
export default function Sidebar({ open, onClose, tasks }) {
  // Compteur dérivé de la liste réelle (état du composant App) : tâches
  // assignées à l'utilisateur connecté, recalculé à chaque évolution
  // de la liste, sans valeur codée en dur.
  const myTasksCount = tasks.filter((task) => task.assigneeId === CURRENT_USER_ID).length;

  const NAV_SECTIONS = [
    {
      title: 'Général',
      items: [
        { id: 'overview', label: "Vue d'ensemble", icon: 'dashboard', active: true },
        { id: 'my-tasks', label: 'Mes tâches', icon: 'check-circle', count: myTasksCount },
        { id: 'all-tasks', label: 'Toutes les tâches', icon: 'list' },
      ],
    },
    {
      title: 'Organisation',
      items: [
        { id: 'projects', label: 'Projets', icon: 'folder' },
        { id: 'team', label: "Membres de l'équipe", icon: 'users' },
      ],
    },
    {
      title: 'Système',
      items: [{ id: 'settings', label: 'Paramètres', icon: 'settings' }],
    },
  ];

  return (
    <aside className={`sidebar${open ? ' sidebar--open' : ''}`} aria-label="Navigation latérale">
      <div className="sidebar__brand">
        <span className="sidebar__logo" aria-hidden="true">
          <svg viewBox="0 0 32 32" width="32" height="32" role="img">
            <rect width="32" height="32" rx="8" fill="var(--color-primary)" />
            <path
              d="M9 17.5l4.5 4.5L23 12.5"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
        <div className="sidebar__brand-text">
          <span className="sidebar__brand-name">TaskBrief</span>
          <span className="sidebar__brand-sub">Espace de travail</span>
        </div>
        <button
          type="button"
          className="sidebar__close"
          onClick={onClose}
          aria-label="Fermer la navigation"
        >
          <Icon name="close" size={18} />
        </button>
      </div>

      <nav className="sidebar__nav">
        {NAV_SECTIONS.map((section) => (
          <div className="sidebar__section" key={section.title}>
            <p className="sidebar__section-title">{section.title}</p>
            {section.items.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`sidebar__link${item.active ? ' sidebar__link--active' : ''}`}
                aria-current={item.active ? 'page' : undefined}
              >
                <Icon name={item.icon} size={17} />
                <span className="sidebar__link-label">{item.label}</span>
                {item.count ? <span className="sidebar__count">{item.count}</span> : null}
              </button>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}
