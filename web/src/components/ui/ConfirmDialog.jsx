import { useRef } from 'react';
import useModalA11y from '../../hooks/useModalA11y.js';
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
  const dialogRef = useRef(null);
  const confirmRef = useRef(null);

  // Focus initial sur la confirmation, maintien du focus dans la
  // fenêtre, fermeture avec Échap et restitution du focus au déclencheur.
  useModalA11y({
    dialogRef,
    initialFocusRef: confirmRef,
    onEscape: onCancel,
  });

  return (
    <div className="confirm-dialog" role="presentation">
      <div className="confirm-dialog__backdrop" onClick={onCancel} aria-hidden="true" />
      <div
        className="confirm-dialog__panel"
        ref={dialogRef}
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
