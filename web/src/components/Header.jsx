import './Header.css';

// En-tête global : marque TaskBrief et navigation d'accueil.
export default function Header() {
  return (
    <header className="header">
      <div className="header-inner">
        <span className="header-brand-name">TaskBrief</span>
        <nav className="header-nav" aria-label="Navigation principale">
          <a href="#accueil">Accueil</a>
          <a href="#fonctionnalites">Fonctionnalités</a>
        </nav>
      </div>
    </header>
  );
}
