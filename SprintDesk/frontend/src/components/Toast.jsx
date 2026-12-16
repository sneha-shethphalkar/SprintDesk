import { CheckCircle2, X, XCircle } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  if (!toast) return null;
  const Icon = toast.type === 'error' ? XCircle : CheckCircle2;

  return (
    <div className={`toast ${toast.type}`} key={toast.id} role="status">
      <Icon size={18} />
      <span>{toast.message}</span>
      <button className="icon-btn" onClick={onClose} aria-label="Dismiss">
        <X size={16} />
      </button>
    </div>
  );
}
