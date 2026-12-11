import Icon from './icons/Icon.jsx';
import Avatar from './ui/Avatar.jsx';
import './Header.css';

// En-tête principal du tableau de bord : titre de bienvenue,
// recherche globale, notifications et profil utilisateur.
export default function Header({ onOpenNav }) {
  return (
    <header className="topbar">
      <div className="topbar__intro">
        <button
          type="button"
          className="topbar__menu"
          onClick={onOpenNav}
          aria-label="Ouvrir la navigation"
        >
          <Icon name="menu" size={20} />
        </button>
        <div className="topbar__intro-text">
          <h1 className="topbar__title">Bonjour Luc,</h1>
          <p className="topbar__subtitle">
            Voici l'état de vos tâches et de votre équipe aujourd'hui.
          </p>
        </div>
      </div>

      <div className="topbar__actions">
        <div className="topbar__search">
          <Icon name="search" size={15} />
          <input
            type="search"
            placeholder="Rechercher une tâche, un projet…"
            aria-label="Recherche globale"
          />
        </div>
        <button
          type="button"
          className="topbar__icon-button"
          aria-label="Notifications (bientôt disponible)"
          title="Notifications — bientôt disponible"
        >
          <Icon name="bell" size={17} />
          <span className="topbar__notif-dot" aria-hidden="true" />
        </button>
        <div className="topbar__profile">
          <Avatar name="Luc R." size={36} />
          <div className="topbar__profile-text">
            <span className="topbar__profile-name">Luc R.</span>
            <span className="topbar__profile-role">Responsable produit</span>
          </div>
        </div>
      </div>
    </header>
  );
}
