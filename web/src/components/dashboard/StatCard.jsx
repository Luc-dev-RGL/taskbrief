import Icon from '../icons/Icon.jsx';
import './StatCard.css';

// Carte d'indicateur : icône thématique, valeur et libellé.
export default function StatCard({ icon, label, value, hint, tone = 'primary' }) {
  return (
    <article className={`stat-card stat-card--${tone}`}>
      <div className="stat-card__icon">
        <Icon name={icon} size={20} />
      </div>
      <div className="stat-card__body">
        <span className="stat-card__value">{value}</span>
        <span className="stat-card__label">{label}</span>
        {hint ? <span className="stat-card__hint">{hint}</span> : null}
      </div>
    </article>
  );
}
