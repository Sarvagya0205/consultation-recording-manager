import { useState, useRef } from 'react';
import { HiOutlineCloudUpload, HiOutlineVideoCamera, HiOutlineX } from 'react-icons/hi';
import { IoMusicalNotesOutline } from 'react-icons/io5';

function formatFileSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
}

export default function FileUploader({ onFileSelect, selectedFile, onClear }) {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) onFileSelect(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleClick = () => {
    inputRef.current?.click();
  };

  const handleChange = (e) => {
    const file = e.target.files?.[0];
    if (file) onFileSelect(file);
  };

  const isAudio = selectedFile?.type?.startsWith('audio/');
  const isVideo = selectedFile?.type?.startsWith('video/');

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="audio/*,video/*"
        onChange={handleChange}
        style={{ display: 'none' }}
        id="file-upload-input"
      />

      {!selectedFile ? (
        <div
          onClick={handleClick}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          style={{
            border: `2px dashed ${isDragOver ? 'var(--accent-primary)' : 'var(--border-default)'}`,
            borderRadius: 'var(--radius-lg)',
            padding: '48px 24px',
            textAlign: 'center',
            cursor: 'pointer',
            background: isDragOver ? 'rgba(124, 58, 237, 0.05)' : 'var(--bg-input)',
            transition: 'all var(--transition-normal)',
          }}
          id="file-drop-zone"
        >
          <div style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            background: 'rgba(124, 58, 237, 0.1)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px',
          }}>
            <HiOutlineCloudUpload size={28} color="var(--accent-secondary)" />
          </div>
          <p style={{ fontWeight: 600, marginBottom: 4, color: 'var(--text-primary)' }}>
            Drop your recording here
          </p>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
            or click to browse · Audio & Video supported · Max 50 MB
          </p>
        </div>
      ) : (
        <div style={{
          border: '1px solid var(--border-active)',
          borderRadius: 'var(--radius-lg)',
          padding: 20,
          background: 'rgba(124, 58, 237, 0.05)',
          display: 'flex',
          alignItems: 'center',
          gap: 16,
        }}>
          <div style={{
            width: 48,
            height: 48,
            borderRadius: 'var(--radius-md)',
            background: 'rgba(124, 58, 237, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}>
            {isVideo ? <HiOutlineVideoCamera size={22} color="var(--accent-secondary)" /> :
             isAudio ? <IoMusicalNotesOutline size={22} color="var(--accent-secondary)" /> :
             <HiOutlineCloudUpload size={22} color="var(--accent-secondary)" />}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{
              fontWeight: 500,
              fontSize: '0.875rem',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}>
              {selectedFile.name}
            </p>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>
              {formatFileSize(selectedFile.size)} · {selectedFile.type || 'Unknown type'}
            </p>
          </div>
          <button
            onClick={onClear}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: 4,
            }}
            title="Remove file"
          >
            <HiOutlineX size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
