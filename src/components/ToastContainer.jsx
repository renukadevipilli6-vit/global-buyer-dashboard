import { CheckCircle2, AlertTriangle, XCircle, Info, X } from 'lucide-react';
import { useBuyers } from '../context/BuyerContext';

const ICONS = {
  success: { Icon: CheckCircle2, color: '#34d399' },
  warning: { Icon: AlertTriangle, color: '#fbbf24' },
  danger: { Icon: XCircle, color: '#f87171' },
  info: { Icon: Info, color: '#60a5fa' },
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useBuyers();
  if (toasts.length === 0) return null;

  return (
    <div className="gb-toast-stack" aria-live="polite">
      {toasts.map((toast) => {
        const { Icon, color } = ICONS[toast.variant] || ICONS.info;
        return (
          <div key={toast.id} className={`gb-toast ${toast.variant}`}>
            <Icon size={18} style={{ color, flexShrink: 0, marginTop: 1 }} />
            <div className="flex-grow-1">{toast.message}</div>
            <button
              type="button"
              className="btn btn-link p-0 text-white-50 border-0"
              onClick={() => dismissToast(toast.id)}
              aria-label="Close notification"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
