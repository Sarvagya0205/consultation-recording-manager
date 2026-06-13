import { getRecordingFileUrl } from '../api/recordings';

export default function MediaPlayer({ recordingId, mimeType, filename }) {
  const fileUrl = getRecordingFileUrl(recordingId);
  const videoExtensions = ['.mov', '.mp4', '.webm', '.ogv', '.avi', '.mkv'];
  const hasVideoExt = filename && videoExtensions.some(ext => filename.toLowerCase().endsWith(ext));
  const isVideo = mimeType?.startsWith('video/') || hasVideoExt;

  const containerStyle = {
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
    background: '#000',
    border: '1px solid var(--border-subtle)',
  };

  if (isVideo) {
    return (
      <div style={containerStyle}>
        <video
          controls
          style={{ width: '100%', display: 'block', maxHeight: 400 }}
          preload="metadata"
          id="media-player"
        >
          <source src={fileUrl} type={mimeType} />
          Your browser does not support the video element.
        </video>
      </div>
    );
  }

  return (
    <div style={{
      ...containerStyle,
      background: 'var(--bg-card)',
      padding: '32px 24px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 20,
    }}>
      {/* Waveform decoration */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 3,
        height: 48,
      }}>
        {Array.from({ length: 24 }).map((_, i) => (
          <div
            key={i}
            style={{
              width: 3,
              height: `${12 + Math.sin(i * 0.6) * 20 + Math.random() * 16}px`,
              background: 'var(--accent-primary)',
              borderRadius: 2,
              opacity: 0.3 + Math.sin(i * 0.5) * 0.3,
            }}
          />
        ))}
      </div>

      <audio
        controls
        style={{ width: '100%', maxWidth: 500, outline: 'none' }}
        preload="metadata"
        id="media-player"
      >
        <source src={fileUrl} type={mimeType} />
        Your browser does not support the audio element.
      </audio>
    </div>
  );
}
