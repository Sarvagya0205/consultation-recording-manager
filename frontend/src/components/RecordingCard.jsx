import { Link } from 'react-router-dom';
import { HiOutlineCalendar, HiOutlineUser, HiOutlineTrash, HiOutlineDocumentText, HiOutlineLightBulb } from 'react-icons/hi';

function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

function formatDate(dateStr) {
  try {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

const categoryColors = {
  'Birth Chart': 'badge-purple',
  'Transit': 'badge-blue',
  'Horary': 'badge-amber',
  'Compatibility': 'badge-green',
  'General': 'badge-purple',
};

export default function RecordingCard({ recording, onDelete, index = 0 }) {
  const badgeClass = categoryColors[recording.category] || 'badge-purple';
  const hasTranscript = !!recording.transcript;
  const hasSummary = !!recording.summary;

  return (
    <div
      className="glass-card animate-fade-in"
      style={{
        padding: 24,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        animationDelay: `${index * 0.06}s`,
        opacity: 0,
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <Link
            to={`/consultation/${recording.id}`}
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: '1.1rem',
              fontWeight: 600,
              color: 'var(--text-primary)',
              textDecoration: 'none',
              transition: 'color var(--transition-fast)',
              display: 'block',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
            onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-secondary)'}
            onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-primary)'}
          >
            {recording.client_name}
          </Link>
          <span className={`badge ${badgeClass}`} style={{ marginTop: 8, display: 'inline-flex' }}>
            {recording.category}
          </span>
        </div>
        <button
          onClick={(e) => { e.preventDefault(); onDelete(recording); }}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--text-muted)',
            cursor: 'pointer',
            padding: 6,
            borderRadius: 'var(--radius-sm)',
            transition: 'all var(--transition-fast)',
            flexShrink: 0,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = 'var(--error)';
            e.currentTarget.style.background = 'var(--error-bg)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = 'var(--text-muted)';
            e.currentTarget.style.background = 'none';
          }}
          title="Delete recording"
          id={`delete-btn-${recording.id}`}
        >
          <HiOutlineTrash size={18} />
        </button>
      </div>

      {/* Meta Info */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
          <HiOutlineCalendar size={14} />
          <span>{formatDate(recording.consultation_date)}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
          <HiOutlineUser size={14} />
          <span>{recording.original_filename} · {formatFileSize(recording.file_size)}</span>
        </div>
      </div>

      {/* AI Status */}
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          fontSize: '0.75rem',
          color: hasTranscript ? 'var(--success)' : 'var(--text-muted)',
        }}>
          <HiOutlineDocumentText size={14} />
          {hasTranscript ? 'Transcribed' : 'No transcript'}
        </div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 4,
          fontSize: '0.75rem',
          color: hasSummary ? 'var(--success)' : 'var(--text-muted)',
        }}>
          <HiOutlineLightBulb size={14} />
          {hasSummary ? 'Summarized' : 'No summary'}
        </div>
      </div>

      {/* View Link */}
      <Link
        to={`/consultation/${recording.id}`}
        className="btn-secondary"
        style={{
          marginTop: 'auto',
          fontSize: '0.8125rem',
          padding: '8px 16px',
          textAlign: 'center',
        }}
      >
        View Details
      </Link>
    </div>
  );
}
