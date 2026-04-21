import { useEffect, useState } from 'react';
import { CircleCheck as CheckCircle, TriangleAlert as AlertTriangle, Circle as XCircle, Info, X } from 'lucide-react';

const icons = {
  success: <CheckCircle size={16} color="#00d2a0" />,
  warning: <AlertTriangle size={16} color="#ffa502" />,
  error: <XCircle size={16} color="#ff4757" />,
  info: <Info size={16} color="#74b9ff" />,
};

const colors = {
  success: { border: 'rgba(0,210,160,0.4)', accent: '#00d2a0' },
  warning: { border: 'rgba(255,165,2,0.4)', accent: '#ffa502' },
  error: { border: 'rgba(255,71,87,0.4)', accent: '#ff4757' },
  info: { border: 'rgba(116,185,255,0.4)', accent: '#74b9ff' },
};

function ToastItem({ toast, onRemove }) {
  const [exiting, setExiting] = useState(false);
  const color = colors[toast.type] || colors.info;

  useEffect(() => {
    const timer = setTimeout(() => {
      setExiting(true);
      setTimeout(() => onRemove(toast.id), 280);
    }, toast.duration || 3500);
    return () => clearTimeout(timer);
  }, [toast.id, toast.duration, onRemove]);

  return (
    <div
      className={exiting ? 'toast-exit' : 'toast-enter'}
      style={{
        background: 'var(--bg-panel)',
        boxShadow: `6px 6px 14px #babecc, -4px -4px 10px #ffffff, 0 0 0 1px ${color.border}`,
        borderRadius: 14,
        padding: '12px 14px',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 10,
        minWidth: 280,
        maxWidth: 360,
        borderLeft: `3px solid ${color.accent}`,
      }}
    >
      <div className="shrink-0 mt-0.5">{icons[toast.type]}</div>
      <div className="flex-1 min-w-0">
        {toast.title && (
          <p className="font-semibold text-sm" style={{ color: '#2d3436', marginBottom: 2 }}>
            {toast.title}
          </p>
        )}
        <p className="text-xs" style={{ color: '#636e72', lineHeight: 1.5 }}>
          {toast.message}
        </p>
      </div>
      <button
        onClick={() => { setExiting(true); setTimeout(() => onRemove(toast.id), 280); }}
        className="shrink-0 mt-0.5"
        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#5f6b78', padding: 2 }}
      >
        <X size={14} />
      </button>
    </div>
  );
}

export default function ToastContainer({ toasts, onRemove }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <ToastItem key={t.id} toast={t} onRemove={onRemove} />
      ))}
    </div>
  );
}
