import './Toast.css';

function CheckCircleIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export function Toast({
  message = '',
  tone = 'berhasil', // 'berhasil' | 'peringatan' | 'gagal' | 'info' | 'utama'
  onClose,
  className = '',
}) {
  if (!message) return null;

  return (
    <div
      className={`atom-toast atom-toast--${tone} ${className}`.trim()}
      role="status"
      aria-live="polite"
    >
      <div className="atom-toast__body">
        <span className="atom-toast__icon">
          <CheckCircleIcon />
        </span>
        <p className="atom-toast__message">{message}</p>
      </div>

      {onClose && (
        <button
          type="button"
          className="atom-toast__close"
          aria-label="Tutup notifikasi"
          onClick={onClose}
        >
          <CloseIcon />
        </button>
      )}
    </div>
  );
}
