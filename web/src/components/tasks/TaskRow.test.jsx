import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import TaskRow from './TaskRow.jsx';

const task = {
  id: 'T-002',
  title: 'Modéliser le schéma PostgreSQL',
  description: 'Définir les tables de la future API.',
  assigneeId: 'm3',
  projectId: 'p3',
  dueDate: '2026-12-12',
  priority: 'haute',
  status: 'en_retard',
};

const member = { id: 'm3', name: 'Karim B.', role: 'Développeur backend' };
const project = { id: 'p3', name: 'API et base de données' };

function renderRow(overrides = {}) {
  return render(
    <ul>
      <TaskRow task={task} member={member} project={project} {...overrides} />
    </ul>,
  );
}

describe('TaskRow', () => {
  it('affiche les informations de la tâche, du responsable et du projet', () => {
    renderRow();

    expect(screen.getByText('T-002')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Modéliser le schéma PostgreSQL' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Définir les tables de la future API.')).toBeInTheDocument();
    expect(screen.getByText('Karim B.')).toBeInTheDocument();
    expect(screen.getByText('API et base de données')).toBeInTheDocument();
    expect(screen.getByText('12 déc.')).toBeInTheDocument();
    expect(screen.getByText('Haute')).toBeInTheDocument();
    expect(screen.getByText('En retard')).toBeInTheDocument();
  });

  it('transmet la tâche aux actions de modification et de suppression', async () => {
    const user = userEvent.setup();
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    renderRow({ onEdit, onDelete });

    await user.click(screen.getByRole('button', { name: 'Modifier la tâche T-002' }));
    await user.click(screen.getByRole('button', { name: 'Supprimer la tâche T-002' }));

    expect(onEdit).toHaveBeenCalledWith(task);
    expect(onDelete).toHaveBeenCalledWith(task);
  });

  it('n’affiche ni description ni actions lorsqu’elles sont absentes', () => {
    renderRow({
      task: { ...task, description: '', dueDate: '' },
      member: undefined,
      project: undefined,
    });

    expect(screen.queryByText('Définir les tables de la future API.')).not.toBeInTheDocument();
    expect(screen.getByText('Non assigné')).toBeInTheDocument();
    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
