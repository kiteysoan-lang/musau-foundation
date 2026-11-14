import { Loader2 } from 'lucide-react';
import Modal from './Modal';

export default function ConfirmDialog({ open, title, message, confirmLabel = 'Supprimer', loading, onConfirm, onCancel }) {
  return (
    <Modal open={open} title={title} onClose={loading ? () => {} : onCancel}>
      <p className="text-sm text-slate-700">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button className="btn-outline" onClick={onCancel} disabled={loading}>Annuler</button>
        <button className="btn-danger" onClick={onConfirm} disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
