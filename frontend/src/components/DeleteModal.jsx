import { HiOutlineExclamation } from 'react-icons/hi';

export default function DeleteModal({ isOpen, onClose, onConfirm, recordingName, isDeleting }) {
  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 200,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg-overlay)',
        backdropFilter: 'blur(4px)',
        animation: 'fadeIn 0.2s ease-out',
      }}
      onClick={onClose}
    >
      <div
        className="animate-fade-in"
        style={{
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-default)',
          borderRadius: 'var(--radius-lg)',
          padding: 32,
          maxWidth: 420,
          width: '90%',
          boxShadow: 'var(--shadow-modal)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Warning Icon */}
        <div style={{
          width: 56,
          height: 56,
          borderRadius: '50%',
          background: 'var(--error-bg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 20px',
        }}>
          <HiOutlineExclamation size={28} color="var(--error)" />
        </div>

        <h3 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.25rem',
          fontWeight: 700,
          textAlign: 'center',
          marginBottom: 8,
        }}>
          Delete Recording
        </h3>

        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '0.875rem',
          textAlign: 'center',
          marginBottom: 24,
          lineHeight: 1.6,
        }}>
          Are you sure you want to delete the recording for{' '}
          <strong style={{ color: 'var(--text-primary)' }}>{recordingName}</strong>?
          This action cannot be undone.
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
          <button className="btn-secondary" onClick={onClose} disabled={isDeleting}>
            Cancel
          </button>
          <button className="btn-danger" onClick={onConfirm} disabled={isDeleting}>
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
