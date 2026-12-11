import Icon from '../icons/Icon.jsx';
import Badge from '../ui/Badge.jsx';
import Avatar from '../ui/Avatar.jsx';
import './TaskRow.css';

const MONTHS_SHORT = [
  'janv.',
  'févr.',
  'mars',
  'avr.',
  'mai',
  'juin',
  'juil.',
  'août',
  'sept.',
  'oct.',
  'nov.',
  'déc.',
];

// « 2026-12-12 » → « 12 déc. » ; sans échéance renseignée, tiret d'attente.
function formatDueDate(isoDate) {
  if (!isoDate) return '—';
  const [, month, day] = isoDate.split('-').map(Number);
  if (!month || !day) return '—';
  return `${day} ${MONTHS_SHORT[month - 1]}`;
}

// Ligne de tâche : titre, description, responsable, échéance,
// priorité et statut — avec une discrète barre latérale de priorité.
// Les actions (modification, suppression) apparaissent en fin de ligne
// quand leurs rappels sont fournis par la liste.
export default function TaskRow({ task, member, project, onEdit, onDelete }) {
  const isLate = task.status === 'en_retard';

  return (
    <li className="task-row" data-priority={task.priority}>
      <div className="task-row__main">
        <div className="task-row__title-group">
          <span className="task-row__id">{task.id}</span>
          <h3 className="task-row__title">{task.title}</h3>
        </div>
        {task.description ? (
          <p className="task-row__description">{task.description}</p>
        ) : null}
        {project ? (
          <span className="task-row__project">
            <Icon name="folder" size={12} />
            {project.name}
          </span>
        ) : null}
      </div>

      <div className="task-row__meta">
        <div className="task-row__assignee">
          <Avatar name={member ? member.name : 'Non assigné'} size={26} />
          <span className="task-row__assignee-name">{member ? member.name : 'Non assigné'}</span>
        </div>
        <div className={`task-row__due${isLate ? ' task-row__due--late' : ''}`}>
          <Icon name={isLate ? 'alert' : 'calendar'} size={14} />
          <span>{formatDueDate(task.dueDate)}</span>
        </div>
        <Badge type="priority" value={task.priority} />
        <Badge type="status" value={task.status} />
        {onEdit || onDelete ? (
          <div className="task-row__actions">
            {onEdit ? (
              <button
                type="button"
                className="task-row__action"
                onClick={() => onEdit(task)}
                aria-label={`Modifier la tâche ${task.id}`}
                title="Modifier la tâche"
              >
                <Icon name="edit" size={15} />
              </button>
            ) : null}
            {onDelete ? (
              <button
                type="button"
                className="task-row__action task-row__action--danger"
                onClick={() => onDelete(task)}
                aria-label={`Supprimer la tâche ${task.id}`}
                title="Supprimer la tâche"
              >
                <Icon name="trash" size={15} />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </li>
  );
}
