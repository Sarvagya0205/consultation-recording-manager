import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HiOutlineCloudUpload } from 'react-icons/hi';
import { uploadRecording } from '../api/recordings';
import FileUploader from '../components/FileUploader';

const CATEGORIES = ['Birth Chart', 'Transit', 'Horary', 'Compatibility', 'General', 'Other'];

export default function Upload() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [clientName, setClientName] = useState('');
  const [category, setCategory] = useState('');
  const [consultationDate, setConsultationDate] = useState('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  const isValid = file && clientName.trim() && category && consultationDate;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isValid) return;
    try {
      setUploading(true);
      setError('');
      setProgress(0);
      await uploadRecording(file, {
        client_name: clientName.trim(),
        category,
        consultation_date: consultationDate,
      }, (p) => setProgress(p));
      setToast({ message: 'Recording uploaded successfully!', type: 'success' });
      setTimeout(() => navigate('/dashboard'), 1500);
    } catch (err) {
      const message = err.response?.data?.detail || 'Upload failed. Please try again.';
      setError(message);
      setToast({ message, type: 'error' });
      setTimeout(() => setToast(null), 4000);
    } finally {
      setUploading(false);
    }
  };

  const labelStyle = {
    display: 'block', fontSize: '0.8125rem', fontWeight: 600,
    color: 'var(--text-secondary)', marginBottom: 8,
    textTransform: 'uppercase', letterSpacing: '0.05em',
  };

  return (
    <div className="page-container" style={{ maxWidth: 640 }}>
      <div className="animate-fade-in">
        <h1 className="section-title">Upload Recording</h1>
        <p className="section-subtitle">Add a new consultation recording with client details</p>
      </div>

      <form onSubmit={handleSubmit} className="animate-fade-in-up" style={{ opacity: 0 }}>
        <div className="glass-card" style={{ padding: 32 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div>
              <label style={labelStyle}>Recording File *</label>
              <FileUploader onFileSelect={setFile} selectedFile={file} onClear={() => setFile(null)} />
            </div>
            <div>
              <label htmlFor="client-name" style={labelStyle}>Client Name *</label>
              <input id="client-name" type="text" value={clientName} onChange={(e) => setClientName(e.target.value)}
                placeholder="Enter client's name" className="input-field" maxLength={200} required />
            </div>
            <div>
              <label htmlFor="category" style={labelStyle}>Category *</label>
              <select id="category" value={category} onChange={(e) => setCategory(e.target.value)}
                className="input-field" style={{ cursor: 'pointer' }} required>
                <option value="">Select a category</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="consultation-date" style={labelStyle}>Consultation Date *</label>
              <input id="consultation-date" type="date" value={consultationDate}
                onChange={(e) => setConsultationDate(e.target.value)}
                className="input-field" style={{ cursor: 'pointer', colorScheme: 'dark' }} required />
            </div>

            {error && (
              <div style={{ background: 'var(--error-bg)', border: '1px solid rgba(239,68,68,0.2)',
                borderRadius: 'var(--radius-md)', padding: '12px 16px', fontSize: '0.8125rem', color: 'var(--error)' }}>
                {error}
              </div>
            )}

            {uploading && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 8 }}>
                  <span>Uploading...</span><span>{progress}%</span>
                </div>
                <div style={{ height: 6, background: 'var(--bg-input)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${progress}%`, background: 'var(--gradient-primary)',
                    backgroundSize: '200% 100%', animation: 'gradient-shift 2s ease infinite',
                    borderRadius: 3, transition: 'width 0.3s ease' }} />
                </div>
              </div>
            )}

            <button type="submit" className="btn-primary" disabled={!isValid || uploading}
              style={{ width: '100%', padding: '14px 24px', fontSize: '0.9375rem' }}>
              <HiOutlineCloudUpload size={20} />
              {uploading ? 'Uploading...' : 'Upload Recording'}
            </button>
          </div>
        </div>
      </form>

      {toast && <div className={`toast toast-${toast.type}`}>{toast.message}</div>}
    </div>
  );
}
