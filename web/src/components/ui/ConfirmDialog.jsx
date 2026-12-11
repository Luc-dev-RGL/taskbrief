import { useEffect, useRef } from 'react';
import Icon from '../icons/Icon.jsx';
import './ConfirmDialog.css';

// Fenêtre de confirmation intégrée (role="alertdialog") : elle remplace
// toute utilisation de window.confirm() par une boîte cohérente avec le
// design system. Le focus part du bouton confirmatoire, Échap et le
// clic sur le voile ou sur « Annuler » ferment sans conséquence, et le
// focus est restitué à l'élément déclencheur à la fermeture. Le
// défilement de la page est suspendu pendant l'affichage, comme pour
// la fenêtre des tâches.
export default function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Supprimer',
  cancelLabel = 'Annuler',
  onConfirm,
  onCancel,
}) {
  const confirmRef = useRef(null);

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const previousBodyOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    confirmRef.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousBodyOverflow;
      previouslyFocused?.focus?.();
    };
  }, [onCancel]);

  return (
    <div className="confirm-dialog" role="presentation">
      <div className="confirm-dialog__backdrop" onClick={onCancel} aria-hidden="true" />
      <div
        className="confirm-dialog__panel"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        aria-describedby="confirm-dialog-message"
      >
        <div className="confirm-dialog__header">
          <span className="confirm-dialog__icon" aria-hidden="true">
            <Icon name="alert" size={20} />
          </span>
          <div>
            <h2 className="confirm-dialog__title" id="confirm-dialog-title">
              {title}
            </h2>
            <p className="confirm-dialog__message" id="confirm-dialog-message">
              {message}
            </p>
          </div>
        </div>
        <div className="confirm-dialog__footer">
          <button type="button" className="confirm-dialog__cancel" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button
            type="button"
            ref={confirmRef}
            className="confirm-dialog__confirm"
            onClick={onConfirm}
          >
            <Icon name="trash" size={15} />
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
