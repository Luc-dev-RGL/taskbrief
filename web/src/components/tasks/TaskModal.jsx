import { useEffect, useRef, useState } from 'react';
import { members } from '../../data/tasks.js';
import { STATUS_LABELS, PRIORITY_LABELS } from '../ui/Badge.jsx';
import Icon from '../icons/Icon.jsx';
import './TaskModal.css';

// Valeurs initiales du formulaire : priorité et statut par défaut
// repris des valeurs existantes du modèle de tâches (data/tasks.js).
const INITIAL_FORM = {
  title: '',
  description: '',
  assigneeId: '',
  dueDate: '',
  priority: 'moyenne',
  status: 'a_faire',
};

// Prochain identifiant libre (T-001, T-002…) : calculé d'après la liste
// réelle en mémoire, sans compteur codé en dur.
export function nextTaskId(tasks) {
  const maxExisting = tasks.reduce((max, task) => {
    const match = /^T-(\d+)$/.exec(task.id);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `T-${String(maxExisting + 1).padStart(3, '0')}`;
}

// Seul le titre est obligatoire ; les autres champs sont facultatifs
// et reprennent une valeur par défaut cohérente avec le modèle.
export function validateForm(form) {
  if (!form.title.trim()) {
    return { title: 'Le titre est obligatoire.' };
  }
  return {};
}

// Valeurs du formulaire dérivées d'une tâche existante : les références
// vides (responsable, échéance) reviennent à la représentation du
// formulaire (chaîne vide) plutôt qu'à `null`.
export function taskToForm(task) {
  return {
    title: task.title,
    description: task.description || '',
    assigneeId: task.assigneeId || '',
    dueDate: task.dueDate || '',
    priority: task.priority,
    status: task.status,
  };
}

// Fenêtre modale de création ou de modification de tâche. Elle n'est
// rendue que lorsqu'elle est ouverte : le formulaire repart de ses
// valeurs initiales à chaque ouverture — valeurs par défaut en création,
// valeurs actuelles de la tâche en modification (prop `task`).
export default function TaskModal({ tasks, onClose, onAddTask, task, onEditTask }) {
  const isEditing = Boolean(task);
  const [form, setForm] = useState(isEditing ? taskToForm(task) : INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const titleRef = useRef(null);
  const submittedRef = useRef(false);

  // Focus initial sur le champ titre, fermeture au clavier (Échap) et
  // restitution du focus à l'élément qui a ouvert la fenêtre.
  // La page sous la modal reste figée : le défilement du corps est
  // suspendu tant que la fenêtre est ouverte, puis restitué au départ.
  //
  // Comportement de la dépendance `onClose` (Mission 04, point vérifié) :
  // la prop est une closure créée par TasksSection à chacun de ses
  // rendus, elle change donc d'identité quand le parent se met à jour.
  // Aujourd'hui aucun état du parent n'évolue pendant l'ouverture — la
  // fenêtre couvre l'interface, et la seule évolution possible (la
  // soumission) démonte immédiatement la fenêtre dans la même vague de
  // rendu. L'effet ne se réexécute donc jamais en cours d'utilisation :
  // le focus est capturé puis restitué une seule fois, ce qui a été
  // vérifié pour la création réussie, l'annulation et Échap (y compris
  // avec le double montage de StrictMode en développement).
  // À surveiller si un jour le parent peut se re-rendre pendant
  // l'ouverture : le focus « précédent » serait alors capturé depuis la
  // fenêtre elle-même ; il faudra stabiliser la référence de la prop.
  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    titleRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousBodyOverflow;
      previouslyFocused?.focus?.();
    };
  }, [onClose]);

  const setField = (field) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [field]: value }));
    // L'erreur du champ s'efface dès que l'utilisateur recommence à saisir.
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    // Protection anti double-soumission (double clic, Entrée répétée).
    if (submittedRef.current) return;

    const nextErrors = validateForm(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      titleRef.current?.focus();
      return;
    }

    submittedRef.current = true;
    setSubmitted(true);

    if (isEditing) {
      // Modification : l'identifiant et le projet d'origine sont
      // conservés tels quels, seuls les champs éditables évoluent.
      onEditTask({
        ...task,
        title: form.title.trim(),
        description: form.description.trim(),
        assigneeId: form.assigneeId || null,
        dueDate: form.dueDate,
        priority: form.priority,
        status: form.status,
      });
    } else {
      // Objet tâche conforme au modèle existant de data/tasks.js :
      // sans responsable ni projet renseigné, la référence est `null`.
      onAddTask({
        id: nextTaskId(tasks),
        title: form.title.trim(),
        description: form.description.trim(),
        assigneeId: form.assigneeId || null,
        projectId: null,
        dueDate: form.dueDate,
        priority: form.priority,
        status: form.status,
      });
    }
    onClose();
  };

  return (
    <div className="task-modal" role="presentation">
      <div className="task-modal__backdrop" onClick={onClose} aria-hidden="true" />
      <div
        className="task-modal__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-modal-title"
      >
        <div className="task-modal__header">
          <div>
            <h2 className="task-modal__title" id="task-modal-title">
              {isEditing ? 'Modifier la tâche' : 'Nouvelle tâche'}
            </h2>
            <p className="task-modal__subtitle">
              {isEditing
                ? `Ajustez les informations de la tâche ${task.id}.`
                : "Ajoutez une tâche au tableau de bord de l'équipe."}
            </p>
          </div>
          <button
            type="button"
            className="task-modal__close"
            onClick={onClose}
            aria-label="Fermer la fenêtre"
          >
            <Icon name="close" size={17} />
          </button>
        </div>

        <form className="task-modal__form" onSubmit={handleSubmit} noValidate>
          <div className="task-modal__field task-modal__field--full">
            <label className="task-modal__label" htmlFor="task-title">
              Titre de la tâche <span aria-hidden="true">*</span>
            </label>
            <input
              id="task-title"
              ref={titleRef}
              type="text"
              className={`task-modal__input${errors.title ? ' task-modal__input--invalid' : ''}`}
              value={form.title}
              onChange={setField('title')}
              placeholder="Ex. : Préparer la revue de sprint"
              maxLength={120}
              aria-required="true"
              aria-invalid={errors.title ? 'true' : undefined}
              aria-describedby={errors.title ? 'task-title-error' : undefined}
            />
            {errors.title ? (
              <p className="task-modal__error" id="task-title-error" role="alert">
                {errors.title}
              </p>
            ) : null}
          </div>

          <div className="task-modal__field task-modal__field--full">
            <label className="task-modal__label" htmlFor="task-description">
              Description <span className="task-modal__optional">(facultative)</span>
            </label>
            <textarea
              id="task-description"
              className="task-modal__input task-modal__textarea"
              value={form.description}
              onChange={setField('description')}
              rows={3}
              placeholder="Précisions, contexte, critères d'acceptation…"
            />
          </div>

          <div className="task-modal__field">
            <label className="task-modal__label" htmlFor="task-assignee">
              Responsable
            </label>
            <select
              id="task-assignee"
              className="task-modal__input"
              value={form.assigneeId}
              onChange={setField('assigneeId')}
            >
              <option value="">Non assigné</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
            </select>
          </div>

          <div className="task-modal__field">
            <label className="task-modal__label" htmlFor="task-due-date">
              Date d'échéance
            </label>
            <input
              id="task-due-date"
              type="date"
              className="task-modal__input"
              value={form.dueDate}
              onChange={setField('dueDate')}
            />
          </div>

          <div className="task-modal__field">
            <label className="task-modal__label" htmlFor="task-priority">
              Priorité
            </label>
            <select
              id="task-priority"
              className="task-modal__input"
              value={form.priority}
              onChange={setField('priority')}
            >
              {Object.entries(PRIORITY_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="task-modal__field">
            <label className="task-modal__label" htmlFor="task-status">
              {isEditing ? 'Statut' : 'Statut initial'}
            </label>
            <select
              id="task-status"
              className="task-modal__input"
              value={form.status}
              onChange={setField('status')}
            >
              {Object.entries(STATUS_LABELS).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="task-modal__footer">
            <button type="button" className="task-modal__cancel" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="task-modal__submit" disabled={submitted}>
              {isEditing ? (
                <>
                  <Icon name="edit" size={15} />
                  Enregistrer les modifications
                </>
              ) : (
                <>
                  <Icon name="plus" size={15} />
                  Créer la tâche
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
