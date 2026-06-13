import { useState } from 'react';
import { HiOutlineClipboardCopy, HiOutlineCheck, HiOutlineDocumentText } from 'react-icons/hi';

export default function TranscriptPanel({ transcript }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(transcript);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
      const textarea = document.createElement('textarea');
      textarea.value = transcript;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (!transcript) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '40px 20px',
        color: 'var(--text-muted)',
      }}>
        <HiOutlineDocumentText size={40} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
        <p style={{ fontSize: '0.875rem' }}>No transcript available yet</p>
        <p style={{ fontSize: '0.75rem', marginTop: 4 }}>
          Click "Generate Transcript" to transcribe this recording
        </p>
      </div>
    );
  }

  return (
    <div>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
      }}>
        <h3 style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1rem',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          gap: 8,
        }}>
          <HiOutlineDocumentText size={18} color="var(--accent-secondary)" />
          Transcript
        </h3>
        <button
          onClick={handleCopy}
          style={{
            background: 'none',
            border: '1px solid var(--border-default)',
            color: copied ? 'var(--success)' : 'var(--text-secondary)',
            cursor: 'pointer',
            padding: '6px 12px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.75rem',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            transition: 'all var(--transition-fast)',
          }}
        >
          {copied ? <HiOutlineCheck size={14} /> : <HiOutlineClipboardCopy size={14} />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>

      <div style={{
        background: 'var(--bg-input)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        padding: 20,
        maxHeight: 400,
        overflowY: 'auto',
        fontSize: '0.875rem',
        lineHeight: 1.8,
        color: 'var(--text-secondary)',
        whiteSpace: 'pre-wrap',
      }}>
        {transcript}
      </div>
    </div>
  );
}
