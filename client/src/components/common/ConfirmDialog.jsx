import Modal from './Modal';
import { Spinner } from './Spinner';

export default function ConfirmDialog({ open, title, message, confirmText = 'Delete', loading, onConfirm, onCancel }) {
  return (
    <Modal open={open} title={title} onClose={onCancel}>
      <p className="text-sm text-slate-600">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button className="btn-secondary" onClick={onCancel} disabled={loading}>Cancel</button>
        <button className="btn-danger" onClick={onConfirm} disabled={loading}>
          {loading && <Spinner className="h-4 w-4 !text-white" />}
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}
