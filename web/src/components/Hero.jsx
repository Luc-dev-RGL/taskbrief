import './Hero.css';

// Section d'accueil : message principal et appel à l'action.
export default function Hero() {
  return (
    <section className="hero" id="accueil">
      <p className="hero-badge">Version web en construction</p>
      <h1 className="hero-title">Clarifiez vos missions, organisez votre travail.</h1>
      <p className="hero-subtitle">
        TaskBrief permet à votre équipe de créer des tâches, d’attribuer les
        responsabilités et de suivre l’avancement des travaux, depuis le Web
        et le mobile.
      </p>
      <div className="hero-actions">
        <a className="hero-button" href="#fonctionnalites">
          Découvrir les fonctionnalités
        </a>
      </div>
    </section>
  );
}
