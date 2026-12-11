import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import TaskModal, { nextTaskId, taskToForm, validateForm } from './TaskModal.jsx';

const tasks = [
  {
    id: 'T-001',
    title: 'Première tâche',
    description: '',
    assigneeId: null,
    projectId: null,
    dueDate: '',
    priority: 'moyenne',
    status: 'a_faire',
  },
  {
    id: 'T-003',
    title: 'Troisième tâche',
    description: '',
    assigneeId: 'm2',
    projectId: 'p1',
    dueDate: '2026-12-12',
    priority: 'haute',
    status: 'en_cours',
  },
];

function ModalHarness({ task = null, onAddTask = vi.fn(), onEditTask = vi.fn() }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Ouvrir la fenêtre
      </button>
      {open ? (
        <TaskModal
          tasks={tasks}
          task={task}
          onClose={() => setOpen(false)}
          onAddTask={onAddTask}
          onEditTask={onEditTask}
        />
      ) : null}
    </>
  );
}

describe('utilitaires du formulaire de tâche', () => {
  it('calcule l’identifiant suivant à partir du plus grand identifiant existant', () => {
    expect(nextTaskId(tasks)).toBe('T-004');
    expect(nextTaskId([])).toBe('T-001');
    expect(nextTaskId([{ id: 'T-009' }, { id: 'hors-format' }])).toBe('T-010');
  });

  it('refuse un titre vide et accepte un titre renseigné', () => {
    expect(validateForm({ title: '   ' })).toEqual({ title: 'Le titre est obligatoire.' });
    expect(validateForm({ title: 'Titre valide' })).toEqual({});
  });

  it('convertit les références vides en chaînes pour le formulaire', () => {
    expect(
      taskToForm({
        title: 'Tâche',
        description: '',
        assigneeId: null,
        dueDate: '',
        priority: 'moyenne',
        status: 'a_faire',
      }),
    ).toEqual({
      title: 'Tâche',
      description: '',
      assigneeId: '',
      dueDate: '',
      priority: 'moyenne',
      status: 'a_faire',
    });
  });
});

describe('TaskModal en création', () => {
  it('place le focus initial sur le titre et expose les attributs ARIA du dialogue', () => {
    render(<TaskModal tasks={tasks} onClose={vi.fn()} onAddTask={vi.fn()} onEditTask={vi.fn()} />);

    const dialog = screen.getByRole('dialog', { name: 'Nouvelle tâche' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-labelledby', 'task-modal-title');
    expect(dialog).toHaveAttribute('aria-describedby', 'task-modal-description');
    expect(document.getElementById('task-modal-description')).toHaveTextContent(
      "Ajoutez une tâche au tableau de bord de l'équipe.",
    );
    expect(screen.getByLabelText(/Titre de la tâche/)).toHaveFocus();
  });

  it('maintient la navigation au clavier dans la fenêtre', async () => {
    const user = userEvent.setup();
    render(
      <TaskModal tasks={tasks} onClose={vi.fn()} onAddTask={vi.fn()} onEditTask={vi.fn()} />,
    );

    const closeButton = screen.getByRole('button', { name: 'Fermer la fenêtre' });
    const submitButton = screen.getByRole('button', { name: 'Créer la tâche' });

    submitButton.focus();
    await user.tab();
    expect(closeButton).toHaveFocus();

    await user.tab({ shift: true });
    expect(submitButton).toHaveFocus();
  });

  it('ramène le focus dans la fenêtre lorsqu’il se trouve à l’extérieur', async () => {
    const user = userEvent.setup();
    render(
      <>
        <button type="button">Bouton extérieur</button>
        <TaskModal
          tasks={tasks}
          onClose={vi.fn()}
          onAddTask={vi.fn()}
          onEditTask={vi.fn()}
        />
      </>,
    );

    const outsideButton = screen.getByRole('button', { name: 'Bouton extérieur' });
    outsideButton.focus();
    await user.tab();

    expect(screen.getByRole('button', { name: 'Fermer la fenêtre' })).toHaveFocus();
  });

  it('crée une tâche complète et transmet les valeurs attendues', async () => {
    const user = userEvent.setup();
    const onAddTask = vi.fn();
    const onClose = vi.fn();
    render(
      <TaskModal
        tasks={tasks}
        onClose={onClose}
        onAddTask={onAddTask}
        onEditTask={vi.fn()}
      />,
    );

    await user.type(screen.getByLabelText(/Titre de la tâche/), 'Préparer la revue');
    await user.type(screen.getByLabelText(/Description/), 'Préparer les points du sprint.');
    await user.selectOptions(screen.getByLabelText('Responsable'), 'm1');
    fireEvent.change(screen.getByLabelText("Date d'échéance"), {
      target: { value: '2026-12-24' },
    });
    await user.selectOptions(screen.getByLabelText('Priorité'), 'haute');
    await user.selectOptions(screen.getByLabelText('Statut initial'), 'en_cours');
    await user.click(screen.getByRole('button', { name: 'Créer la tâche' }));

    expect(onAddTask).toHaveBeenCalledTimes(1);
    expect(onAddTask).toHaveBeenCalledWith({
      id: 'T-004',
      title: 'Préparer la revue',
      description: 'Préparer les points du sprint.',
      assigneeId: 'm1',
      projectId: null,
      dueDate: '2026-12-24',
      priority: 'haute',
      status: 'en_cours',
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('bloque la soumission sans titre et affiche une erreur accessible', async () => {
    const user = userEvent.setup();
    const onAddTask = vi.fn();
    const onClose = vi.fn();
    render(
      <TaskModal
        tasks={tasks}
        onClose={onClose}
        onAddTask={onAddTask}
        onEditTask={vi.fn()}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Créer la tâche' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Le titre est obligatoire.');
    expect(screen.getByLabelText(/Titre de la tâche/)).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByLabelText(/Titre de la tâche/)).toHaveFocus();
    expect(onAddTask).not.toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe('TaskModal en modification', () => {
  const task = {
    id: 'T-002',
    title: 'Ancienne tâche',
    description: 'Description initiale',
    assigneeId: 'm2',
    projectId: 'p1',
    dueDate: '2026-12-08',
    priority: 'urgente',
    status: 'en_retard',
  };

  it('préremplit le formulaire avec la tâche existante', () => {
    render(
      <TaskModal
        tasks={tasks}
        task={task}
        onClose={vi.fn()}
        onAddTask={vi.fn()}
        onEditTask={vi.fn()}
      />,
    );

    expect(screen.getByRole('dialog', { name: 'Modifier la tâche' })).toBeInTheDocument();
    expect(screen.getByLabelText(/Titre de la tâche/)).toHaveValue('Ancienne tâche');
    expect(screen.getByLabelText(/Description/)).toHaveValue('Description initiale');
    expect(screen.getByLabelText('Responsable')).toHaveValue('m2');
    expect(screen.getByLabelText('Priorité')).toHaveValue('urgente');
    expect(screen.getByLabelText('Statut')).toHaveValue('en_retard');
  });

  it('conserve l’identifiant et le projet tout en transmettant les champs modifiés', async () => {
    const user = userEvent.setup();
    const onEditTask = vi.fn();
    const onClose = vi.fn();
    render(
      <TaskModal
        tasks={tasks}
        task={task}
        onClose={onClose}
        onAddTask={vi.fn()}
        onEditTask={onEditTask}
      />,
    );

    const titleInput = screen.getByLabelText(/Titre de la tâche/);
    await user.clear(titleInput);
    await user.type(titleInput, 'Tâche modifiée');
    await user.selectOptions(screen.getByLabelText('Responsable'), 'm3');
    await user.selectOptions(screen.getByLabelText('Priorité'), 'basse');
    await user.selectOptions(screen.getByLabelText('Statut'), 'terminee');
    await user.click(screen.getByRole('button', { name: 'Enregistrer les modifications' }));

    expect(onEditTask).toHaveBeenCalledWith({
      ...task,
      title: 'Tâche modifiée',
      description: 'Description initiale',
      assigneeId: 'm3',
      priority: 'basse',
      status: 'terminee',
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('ferme la fenêtre avec Échap et restitue le focus au déclencheur', async () => {
    const user = userEvent.setup();
    render(<ModalHarness />);

    const trigger = screen.getByRole('button', { name: 'Ouvrir la fenêtre' });
    await user.click(trigger);
    expect(screen.getByRole('dialog', { name: 'Nouvelle tâche' })).toBeInTheDocument();
    expect(screen.getByLabelText(/Titre de la tâche/)).toHaveFocus();
    expect(document.body.style.overflow).toBe('hidden');

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(document.body.style.overflow).toBe('');
  });
});
