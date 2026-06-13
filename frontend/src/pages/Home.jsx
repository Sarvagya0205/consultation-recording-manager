import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlinePlusCircle, HiOutlineViewGrid, HiOutlineDocumentText, HiOutlineLightBulb, HiOutlineCollection } from 'react-icons/hi';
import { RiStarSmileLine } from 'react-icons/ri';
import { getDashboardStats } from '../api/recordings';
import LoadingSpinner from '../components/LoadingSpinner';

function StatCard({ icon: Icon, label, value, color, delay }) {
  return (
    <div
      className="glass-card animate-fade-in"
      style={{
        padding: 24,
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        animationDelay: `${delay}s`,
        opacity: 0,
      }}
    >
      <div style={{
        width: 48,
        height: 48,
        borderRadius: 'var(--radius-md)',
        background: `${color}15`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <p style={{
          fontFamily: 'var(--font-display)',
          fontSize: '1.75rem',
          fontWeight: 800,
          color: 'var(--text-primary)',
          lineHeight: 1,
        }}>
          {value}
        </p>
        <p style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: 4 }}>
          {label}
        </p>
      </div>
    </div>
  );
}

export default function Home() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      setError('Failed to load dashboard stats');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      {/* Hero Section */}
      <div style={{
        position: 'relative',
        overflow: 'hidden',
        padding: '80px 24px 60px',
        textAlign: 'center',
      }}>
        {/* Gradient Orbs */}
        <div style={{
          position: 'absolute',
          top: '-40%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 600,
          height: 600,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(124, 58, 237, 0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute',
          top: '10%',
          right: '10%',
          width: 300,
          height: 300,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
          animation: 'float 6s ease-in-out infinite',
        }} />

        <div style={{ position: 'relative', maxWidth: 700, margin: '0 auto' }}>
          <div className="animate-fade-in" style={{
            width: 72,
            height: 72,
            borderRadius: 20,
            background: 'var(--gradient-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 24px',
            boxShadow: '0 0 40px rgba(124, 58, 237, 0.3)',
            animation: 'float 4s ease-in-out infinite',
          }}>
            <RiStarSmileLine size={36} color="white" />
          </div>

          <h1 className="animate-fade-in" style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2rem, 5vw, 3rem)',
            fontWeight: 800,
            lineHeight: 1.15,
            marginBottom: 16,
            background: 'linear-gradient(135deg, var(--text-primary) 0%, var(--accent-tertiary) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            animationDelay: '0.1s',
            opacity: 0,
          }}>
            Consultation Recording Manager
          </h1>

          <p className="animate-fade-in" style={{
            fontSize: '1.0625rem',
            color: 'var(--text-secondary)',
            maxWidth: 520,
            margin: '0 auto 32px',
            lineHeight: 1.7,
            animationDelay: '0.2s',
            opacity: 0,
          }}>
            Securely organize, review, and analyze your astrology consultations with AI-powered transcription and insights.
          </p>

          <div className="animate-fade-in" style={{
            display: 'flex',
            gap: 12,
            justifyContent: 'center',
            flexWrap: 'wrap',
            animationDelay: '0.3s',
            opacity: 0,
          }}>
            <Link to="/upload" className="btn-primary" style={{ padding: '12px 28px' }}>
              <HiOutlinePlusCircle size={18} />
              Upload New Recording
            </Link>
            <Link to="/dashboard" className="btn-secondary" style={{ padding: '12px 28px' }}>
              <HiOutlineViewGrid size={18} />
              View All Consultations
            </Link>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="page-container" style={{ paddingTop: 0 }}>
        {loading ? (
          <LoadingSpinner text="Loading stats..." />
        ) : error ? (
          <div style={{
            textAlign: 'center',
            padding: 40,
            color: 'var(--text-muted)',
          }}>
            <p>{error}</p>
            <button className="btn-secondary" onClick={loadStats} style={{ marginTop: 16 }}>
              Retry
            </button>
          </div>
        ) : stats && (
          <>
            {/* Stat Cards */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 16,
              marginBottom: 48,
            }}>
              <StatCard
                icon={HiOutlineCollection}
                label="Total Recordings"
                value={stats.total_recordings}
                color="#7c3aed"
                delay={0.1}
              />
              <StatCard
                icon={HiOutlineDocumentText}
                label="Transcribed"
                value={stats.total_transcribed}
                color="#22c55e"
                delay={0.2}
              />
              <StatCard
                icon={HiOutlineLightBulb}
                label="Summarized"
                value={stats.total_summarized}
                color="#f59e0b"
                delay={0.3}
              />
            </div>

            {/* Category Breakdown */}
            {Object.keys(stats.categories).length > 0 && (
              <div className="animate-fade-in" style={{ marginBottom: 48, animationDelay: '0.4s', opacity: 0 }}>
                <h2 style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.25rem',
                  fontWeight: 700,
                  marginBottom: 20,
                }}>
                  Categories
                </h2>
                <div style={{
                  display: 'flex',
                  gap: 12,
                  flexWrap: 'wrap',
                }}>
                  {Object.entries(stats.categories).map(([cat, count]) => (
                    <div
                      key={cat}
                      className="glass-card"
                      style={{
                        padding: '12px 20px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      <span style={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        background: 'var(--accent-primary)',
                      }} />
                      <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>{cat}</span>
                      <span style={{
                        fontSize: '0.75rem',
                        color: 'var(--text-muted)',
                        background: 'rgba(148, 163, 184, 0.08)',
                        padding: '2px 8px',
                        borderRadius: 999,
                      }}>
                        {count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Recordings */}
            {stats.recent_recordings.length > 0 && (
              <div className="animate-fade-in" style={{ animationDelay: '0.5s', opacity: 0 }}>
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 20,
                }}>
                  <h2 style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.25rem',
                    fontWeight: 700,
                  }}>
                    Recent Consultations
                  </h2>
                  <Link to="/dashboard" style={{
                    fontSize: '0.8125rem',
                    color: 'var(--accent-secondary)',
                    textDecoration: 'none',
                  }}>
                    View all →
                  </Link>
                </div>

                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}>
                  {stats.recent_recordings.map((rec) => (
                    <Link
                      key={rec.id}
                      to={`/consultation/${rec.id}`}
                      className="glass-card"
                      style={{
                        padding: '16px 20px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        textDecoration: 'none',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: rec.transcript ? 'var(--success)' : 'var(--text-muted)',
                        }} />
                        <span style={{ fontWeight: 500, fontSize: '0.875rem' }}>{rec.client_name}</span>
                        <span className="badge badge-purple" style={{ fontSize: '0.6875rem' }}>
                          {rec.category}
                        </span>
                      </div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        {new Date(rec.consultation_date).toLocaleDateString('en-US', {
                          month: 'short', day: 'numeric', year: 'numeric'
                        })}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* Empty State */}
            {stats.total_recordings === 0 && (
              <div style={{
                textAlign: 'center',
                padding: '60px 20px',
                color: 'var(--text-muted)',
              }}>
                <HiOutlineCollection size={56} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
                <p style={{ fontSize: '1.0625rem', marginBottom: 8, color: 'var(--text-secondary)' }}>
                  No consultations yet
                </p>
                <p style={{ fontSize: '0.875rem', marginBottom: 24 }}>
                  Upload your first consultation recording to get started
                </p>
                <Link to="/upload" className="btn-primary">
                  <HiOutlinePlusCircle size={18} />
                  Upload Recording
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
