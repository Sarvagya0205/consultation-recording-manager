import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { HiOutlineArrowLeft, HiOutlineCalendar, HiOutlineUser, HiOutlineDocumentText, HiOutlineLightBulb } from 'react-icons/hi';
import { getRecording, transcribeRecording, summarizeRecording } from '../api/recordings';
import MediaPlayer from '../components/MediaPlayer';
import TranscriptPanel from '../components/TranscriptPanel';
import SummaryPanel from '../components/SummaryPanel';
import LoadingSpinner from '../components/LoadingSpinner';

function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function ConsultationDetails() {
  const { id } = useParams();
  const [recording, setRecording] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [transcribing, setTranscribing] = useState(false);
  const [summarizing, setSummarizing] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => { loadRecording(); }, [id]);

  const loadRecording = async () => {
    try {
      setLoading(true);
      const data = await getRecording(id);
      setRecording(data);
    } catch (err) {
      setError('Failed to load recording');
    } finally {
      setLoading(false);
    }
  };

  const handleTranscribe = async () => {
    try {
      setTranscribing(true);
      const updated = await transcribeRecording(id);
      setRecording(updated);
      showToast('Transcript generated successfully!', 'success');
    } catch (err) {
      showToast(err.response?.data?.detail || 'Transcription failed', 'error');
    } finally {
      setTranscribing(false);
    }
  };

  const handleSummarize = async () => {
    try {
      setSummarizing(true);
      const updated = await summarizeRecording(id);
      setRecording(updated);
      showToast('Summary generated successfully!', 'success');
    } catch (err) {
      showToast(err.response?.data?.detail || 'Summarization failed', 'error');
    } finally {
      setSummarizing(false);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  if (loading) return <div className="page-container"><LoadingSpinner text="Loading consultation..." /></div>;
  if (error) return (
    <div className="page-container" style={{ textAlign: 'center', padding: 80 }}>
      <p style={{ color: 'var(--text-muted)', marginBottom: 16 }}>{error}</p>
      <Link to="/dashboard" className="btn-secondary">Back to Dashboard</Link>
    </div>
  );
  if (!recording) return null;

  return (
    <div className="page-container" style={{ maxWidth: 900 }}>
      {/* Back Link */}
      <Link to="/dashboard" className="animate-fade-in" style={{
        display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.8125rem',
        color: 'var(--text-secondary)', textDecoration: 'none', marginBottom: 24,
        transition: 'color var(--transition-fast)',
      }}
        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--accent-secondary)'}
        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
      >
        <HiOutlineArrowLeft size={16} /> Back to Dashboard
      </Link>

      {/* Header */}
      <div className="animate-fade-in" style={{ marginBottom: 24 }}>
        <h1 className="section-title" style={{ fontSize: '1.5rem' }}>{recording.client_name}</h1>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginTop: 8 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            <HiOutlineCalendar size={14} />
            {new Date(recording.consultation_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </span>
          <span className="badge badge-purple">{recording.category}</span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
            <HiOutlineUser size={14} />
            {recording.original_filename} · {formatFileSize(recording.file_size)}
          </span>
        </div>
      </div>

      {/* Media Player */}
      <div className="animate-fade-in-up" style={{ marginBottom: 32, opacity: 0, animationDelay: '0.1s' }}>
        <MediaPlayer recordingId={recording.id} mimeType={recording.mime_type} filename={recording.original_filename} />
      </div>

      {/* AI Actions */}
      <div className="animate-fade-in-up" style={{
        display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 32,
        opacity: 0, animationDelay: '0.2s',
      }}>
        <button className="btn-primary" onClick={handleTranscribe}
          disabled={transcribing} style={{ padding: '10px 20px' }}>
          <HiOutlineDocumentText size={18} />
          {transcribing ? 'Transcribing...' : recording.transcript ? 'Re-generate Transcript' : 'Generate Transcript'}
        </button>
        <button className="btn-secondary" onClick={handleSummarize}
          disabled={summarizing || !recording.transcript} style={{ padding: '10px 20px' }}>
          <HiOutlineLightBulb size={18} />
          {summarizing ? 'Summarizing...' : recording.summary ? 'Re-generate Summary' : 'Generate Summary'}
        </button>
      </div>

      {/* Transcript */}
      <div className="glass-card animate-fade-in-up" style={{ padding: 24, marginBottom: 24, opacity: 0, animationDelay: '0.3s' }}>
        {transcribing ? <LoadingSpinner text="Generating transcript... This may take a moment." /> :
          <TranscriptPanel transcript={recording.transcript} />}
      </div>

      {/* Summary */}
      <div className="glass-card animate-fade-in-up" style={{ padding: 24, opacity: 0, animationDelay: '0.4s' }}>
        {summarizing ? <LoadingSpinner text="Generating AI summary..." /> :
          <SummaryPanel summary={recording.summary} />}
      </div>

      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}
    </div>
  );
}
