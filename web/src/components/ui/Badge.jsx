import './Badge.css';

// Libellés d'affichage des statuts et des priorités.
export const STATUS_LABELS = {
  a_faire: 'À faire',
  en_cours: 'En cours',
  terminee: 'Terminée',
  en_retard: 'En retard',
};

export const PRIORITY_LABELS = {
  basse: 'Basse',
  moyenne: 'Moyenne',
  haute: 'Haute',
  urgente: 'Urgente',
};

// Pastille d'état : `type` vaut « status » (point + fond teinté)
// ou « priority » (teinte chaude, urgence en aplat).
export default function Badge({ type, value }) {
  const label = type === 'status' ? STATUS_LABELS[value] : PRIORITY_LABELS[value];
  if (!label) return null;
  return (
    <span className={`badge badge--${type} badge--${value}`}>
      {type === 'status' ? <span className="badge__dot" aria-hidden="true" /> : null}
      {label}
    </span>
  );
}
