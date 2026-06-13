import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlinePlusCircle, HiOutlineCollection } from 'react-icons/hi';
import { getAllRecordings, searchRecordings, deleteRecording } from '../api/recordings';
import RecordingCard from '../components/RecordingCard';
import SearchBar from '../components/SearchBar';
import DeleteModal from '../components/DeleteModal';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Dashboard() {
  const [recordings, setRecordings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    loadRecordings();
  }, []);

  const loadRecordings = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await getAllRecordings();
      setRecordings(data.recordings);
    } catch (err) {
      setError('Failed to load recordings');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = useCallback(async (query) => {
    try {
      setLoading(true);
      setError('');
      const data = query
        ? await searchRecordings(query)
        : await getAllRecordings();
      setRecordings(data.recordings);
    } catch (err) {
      setError('Search failed');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      await deleteRecording(deleteTarget.id);
      setRecordings((prev) => prev.filter((r) => r.id !== deleteTarget.id));
      showToast('Recording deleted successfully', 'success');
    } catch (err) {
      showToast('Failed to delete recording', 'error');
      console.error(err);
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  return (
    <div className="page-container">
      {/* Header */}
      <div className="animate-fade-in" style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        flexWrap: 'wrap',
        gap: 16,
        marginBottom: 8,
      }}>
        <div>
          <h1 className="section-title">Dashboard</h1>
          <p className="section-subtitle" style={{ marginBottom: 0 }}>
            Manage your consultation recordings
          </p>
        </div>
        <Link to="/upload" className="btn-primary">
          <HiOutlinePlusCircle size={18} />
          New Recording
        </Link>
      </div>

      {/* Search */}
      <div style={{ marginBottom: 32 }}>
        <SearchBar onSearch={handleSearch} />
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSpinner text="Loading recordings..." />
      ) : error ? (
        <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
          <p>{error}</p>
          <button className="btn-secondary" onClick={loadRecordings} style={{ marginTop: 16 }}>
            Retry
          </button>
        </div>
      ) : recordings.length === 0 ? (
        <div style={{
          textAlign: 'center',
          padding: '80px 20px',
          color: 'var(--text-muted)',
        }}>
          <HiOutlineCollection size={56} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
          <p style={{ fontSize: '1.0625rem', marginBottom: 8, color: 'var(--text-secondary)' }}>
            No recordings found
          </p>
          <p style={{ fontSize: '0.875rem', marginBottom: 24 }}>
            Upload your first consultation recording to get started
          </p>
          <Link to="/upload" className="btn-primary">
            <HiOutlinePlusCircle size={18} />
            Upload Recording
          </Link>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
          gap: 16,
        }}>
          {recordings.map((rec, i) => (
            <RecordingCard
              key={rec.id}
              recording={rec}
              onDelete={setDeleteTarget}
              index={i}
            />
          ))}
        </div>
      )}

      {/* Delete Modal */}
      <DeleteModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        recordingName={deleteTarget?.client_name}
        isDeleting={isDeleting}
      />

      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}
