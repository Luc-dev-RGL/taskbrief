import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import ConfirmDialog from './ConfirmDialog.jsx';

const message = 'La tâche T-002 « Modéliser » sera définitivement supprimée.';

function renderDialog(overrides = {}) {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  const view = render(
    <ConfirmDialog
      title="Supprimer la tâche"
      message={message}
      confirmLabel="Supprimer la tâche"
      onConfirm={onConfirm}
      onCancel={onCancel}
      {...overrides}
    />,
  );
  return { ...view, onConfirm, onCancel };
}

function DialogHarness() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Ouvrir la confirmation
      </button>
      {open ? (
        <ConfirmDialog
          title="Supprimer la tâche"
          message={message}
          confirmLabel="Supprimer la tâche"
          onConfirm={() => setOpen(false)}
          onCancel={() => setOpen(false)}
        />
      ) : null}
    </>
  );
}

describe('ConfirmDialog', () => {
  it('expose un dialogue d’alerte accessible et place le focus sur la confirmation', () => {
    renderDialog();

    const dialog = screen.getByRole('alertdialog', { name: 'Supprimer la tâche' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAttribute('aria-describedby', 'confirm-dialog-message');
    expect(screen.getByText(message)).toHaveAttribute('id', 'confirm-dialog-message');
    expect(screen.getByRole('button', { name: 'Supprimer la tâche' })).toHaveFocus();
  });

  it('maintient la navigation Tab entre les deux actions', async () => {
    const user = userEvent.setup();
    renderDialog();

    const cancelButton = screen.getByRole('button', { name: 'Annuler' });
    const confirmButton = screen.getByRole('button', { name: 'Supprimer la tâche' });

    expect(confirmButton).toHaveFocus();
    await user.tab();
    expect(cancelButton).toHaveFocus();

    await user.tab({ shift: true });
    expect(confirmButton).toHaveFocus();
  });

  it('appelle le rappel de confirmation', async () => {
    const user = userEvent.setup();
    const { onConfirm } = renderDialog();

    await user.click(screen.getByRole('button', { name: 'Supprimer la tâche' }));

    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('appelle le rappel d’annulation', async () => {
    const user = userEvent.setup();
    const { onCancel } = renderDialog();

    await user.click(screen.getByRole('button', { name: 'Annuler' }));

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('se ferme avec Échap et restitue le focus au déclencheur', async () => {
    const user = userEvent.setup();
    render(<DialogHarness />);

    const trigger = screen.getByRole('button', { name: 'Ouvrir la confirmation' });
    await user.click(trigger);
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Supprimer la tâche' })).toHaveFocus();

    await user.keyboard('{Escape}');

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('utilise les libellés personnalisés fournis', () => {
    renderDialog({ confirmLabel: 'Oui, supprimer', cancelLabel: 'Non, revenir' });

    expect(screen.getByRole('button', { name: 'Oui, supprimer' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Non, revenir' })).toBeInTheDocument();
  });
});
