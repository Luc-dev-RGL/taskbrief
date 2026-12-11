import { useMemo, useState } from 'react';
import { members, projects } from '../../data/tasks.js';
import Badge, { STATUS_LABELS } from '../ui/Badge.jsx';
import Icon from '../icons/Icon.jsx';
import ConfirmDialog from '../ui/ConfirmDialog.jsx';
import TaskRow from './TaskRow.jsx';
import TaskModal from './TaskModal.jsx';
import './TasksSection.css';

const STATUS_FILTERS = [
  { value: 'tous', label: 'Toutes' },
  { value: 'a_faire', label: STATUS_LABELS.a_faire },
  { value: 'en_cours', label: STATUS_LABELS.en_cours },
  { value: 'terminee', label: STATUS_LABELS.terminee },
  { value: 'en_retard', label: STATUS_LABELS.en_retard },
];

const PRIORITY_OPTIONS = [
  { value: 'toutes', label: 'Toutes les priorités' },
  { value: 'basse', label: 'Basse' },
  { value: 'moyenne', label: 'Moyenne' },
  { value: 'haute', label: 'Haute' },
  { value: 'urgente', label: 'Urgente' },
];

// Tri par échéance croissante ; les tâches sans échéance passent en fin
// de liste (une tâche nouvellement créée peut en être dépourvue).
function compareDueDates(a, b) {
  if (!a.dueDate && !b.dueDate) return 0;
  if (!a.dueDate) return 1;
  if (!b.dueDate) return -1;
  return a.dueDate.localeCompare(b.dueDate);
}

// Section principale de gestion des tâches : recherche locale,
// filtres par statut et priorité, liste triée par échéance.
// La liste provient de l'état du composant App (prop `tasks`) ; la
// création et la modification passent par la même fenêtre modale
// TaskModal, et la suppression exige une confirmation dans la fenêtre
// intégrée ConfirmDialog avant de rejoindre le rappel onDeleteTask.
export default function TasksSection({ tasks, onAddTask, onEditTask, onDeleteTask }) {
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [statusFilter, setStatusFilter] = useState('tous');
  const [priorityFilter, setPriorityFilter] = useState('toutes');

  const memberById = useMemo(() => new Map(members.map((m) => [m.id, m])), []);
  const projectById = useMemo(() => new Map(projects.map((p) => [p.id, p])), []);

  const statusCounts = useMemo(() => {
    const counts = { tous: tasks.length };
    for (const task of tasks) {
      counts[task.status] = (counts[task.status] || 0) + 1;
    }
    return counts;
  }, [tasks]);

  const visibleTasks = useMemo(() => {
    const search = query.trim().toLowerCase();
    return tasks
      .filter((task) => statusFilter === 'tous' || task.status === statusFilter)
      .filter((task) => priorityFilter === 'toutes' || task.priority === priorityFilter)
      .filter(
        (task) =>
          !search ||
          task.title.toLowerCase().includes(search) ||
          task.description.toLowerCase().includes(search),
      )
      .sort(compareDueDates);
  }, [query, statusFilter, priorityFilter, tasks]);

  return (
    <section className="tasks" aria-label="Gestion des tâches">
      <div className="tasks__header">
        <div className="tasks__heading">
          <h2 className="tasks__title">Toutes les tâches</h2>
          <span className="tasks__count">{tasks.length}</span>
        </div>
        <button
          type="button"
          className="tasks__new-button"
          onClick={() => {
            setEditingTask(null);
            setModalOpen(true);
          }}
          aria-haspopup="dialog"
        >
          <Icon name="plus" size={15} />
          Nouvelle tâche
        </button>
      </div>

      <div className="tasks__toolbar">
        <div className="tasks__search">
          <Icon name="search" size={15} />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filtrer par titre ou description…"
            aria-label="Filtrer les tâches par texte"
          />
        </div>

        <div className="tasks__status-filters" role="group" aria-label="Filtrer par statut">
          {STATUS_FILTERS.map((filter) => (
            <button
              type="button"
              key={filter.value}
              className={`tasks__chip${statusFilter === filter.value ? ' tasks__chip--active' : ''}`}
              onClick={() => setStatusFilter(filter.value)}
              aria-pressed={statusFilter === filter.value}
            >
              {filter.label}
              <span className="tasks__chip-count">{statusCounts[filter.value] || 0}</span>
            </button>
          ))}
        </div>

        <select
          className="tasks__priority-select"
          value={priorityFilter}
          onChange={(event) => setPriorityFilter(event.target.value)}
          aria-label="Filtrer par priorité"
        >
          {PRIORITY_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {visibleTasks.length > 0 ? (
        <ul className="tasks__list">
          {visibleTasks.map((task) => (
            <TaskRow
              key={task.id}
              task={task}
              member={memberById.get(task.assigneeId)}
              project={projectById.get(task.projectId)}
              onEdit={(taskToEdit) => {
                setEditingTask(taskToEdit);
                setModalOpen(true);
              }}
              onDelete={(taskToRemove) => setTaskToDelete(taskToRemove)}
            />
          ))}
        </ul>
      ) : (
        <div className="tasks__empty">
          <Icon name="inbox" size={26} />
          <p className="tasks__empty-title">Aucune tâche ne correspond à ces filtres</p>
          <p className="tasks__empty-hint">
            Élargissez la recherche ou réinitialisez les filtres de statut et de priorité.
          </p>
        </div>
      )}

      <p className="tasks__summary">
        {visibleTasks.length} tâche{visibleTasks.length > 1 ? 's' : ''} affichée
        {visibleTasks.length > 1 ? 's' : ''} sur {tasks.length}
      </p>

      {modalOpen ? (
        <TaskModal
          tasks={tasks}
          task={editingTask}
          onClose={() => {
            setModalOpen(false);
            setEditingTask(null);
          }}
          onAddTask={onAddTask}
          onEditTask={onEditTask}
        />
      ) : null}

      {taskToDelete ? (
        <ConfirmDialog
          title="Supprimer la tâche"
          message={`La tâche ${taskToDelete.id} « ${taskToDelete.title} » sera supprimée du tableau de bord. Cette action est irréversible.`}
          confirmLabel="Supprimer la tâche"
          onCancel={() => setTaskToDelete(null)}
          onConfirm={() => {
            onDeleteTask(taskToDelete);
            setTaskToDelete(null);
          }}
        />
      ) : null}
    </section>
  );
}
