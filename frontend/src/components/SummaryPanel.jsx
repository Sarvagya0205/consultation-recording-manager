import { HiOutlineLightBulb, HiOutlineExclamation, HiOutlineCheckCircle, HiOutlineArrowRight } from 'react-icons/hi';

export default function SummaryPanel({ summary }) {
  if (!summary) {
    return (
      <div style={{
        textAlign: 'center',
        padding: '40px 20px',
        color: 'var(--text-muted)',
      }}>
        <HiOutlineLightBulb size={40} style={{ margin: '0 auto 12px', opacity: 0.4 }} />
        <p style={{ fontSize: '0.875rem' }}>No summary available yet</p>
        <p style={{ fontSize: '0.75rem', marginTop: 4 }}>
          Generate a transcript first, then click "Generate Summary"
        </p>
      </div>
    );
  }

  const sections = [
    {
      title: 'Overview',
      icon: HiOutlineLightBulb,
      color: 'var(--accent-secondary)',
      bgColor: 'rgba(124, 58, 237, 0.08)',
      borderColor: 'rgba(124, 58, 237, 0.2)',
      content: summary.overview,
      isList: false,
    },
    {
      title: 'Key Concerns',
      icon: HiOutlineExclamation,
      color: 'var(--warning)',
      bgColor: 'var(--warning-bg)',
      borderColor: 'rgba(245, 158, 11, 0.2)',
      content: summary.key_concerns,
      isList: true,
    },
    {
      title: 'Recommendations',
      icon: HiOutlineCheckCircle,
      color: 'var(--success)',
      bgColor: 'var(--success-bg)',
      borderColor: 'rgba(34, 197, 94, 0.2)',
      content: summary.recommendations,
      isList: true,
    },
    {
      title: 'Follow-up Actions',
      icon: HiOutlineArrowRight,
      color: 'var(--info)',
      bgColor: 'var(--info-bg)',
      borderColor: 'rgba(59, 130, 246, 0.2)',
      content: summary.follow_up_actions,
      isList: true,
    },
  ];

  return (
    <div>
      <h3 style={{
        fontFamily: 'var(--font-display)',
        fontSize: '1rem',
        fontWeight: 600,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        marginBottom: 16,
      }}>
        <HiOutlineLightBulb size={18} color="var(--accent-secondary)" />
        AI Summary
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {sections.map((section) => {
          const Icon = section.icon;
          const hasContent = section.isList
            ? section.content && section.content.length > 0
            : !!section.content;

          if (!hasContent) return null;

          return (
            <div
              key={section.title}
              style={{
                background: section.bgColor,
                border: `1px solid ${section.borderColor}`,
                borderRadius: 'var(--radius-md)',
                padding: 16,
              }}
            >
              <h4 style={{
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: section.color,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                marginBottom: 10,
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}>
                <Icon size={15} />
                {section.title}
              </h4>

              {section.isList ? (
                <ul style={{
                  listStyle: 'none',
                  padding: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}>
                  {section.content.map((item, i) => (
                    <li
                      key={i}
                      style={{
                        fontSize: '0.8125rem',
                        color: 'var(--text-secondary)',
                        paddingLeft: 16,
                        position: 'relative',
                        lineHeight: 1.6,
                      }}
                    >
                      <span style={{
                        position: 'absolute',
                        left: 0,
                        top: '0.5em',
                        width: 5,
                        height: 5,
                        borderRadius: '50%',
                        background: section.color,
                        opacity: 0.6,
                      }} />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p style={{
                  fontSize: '0.8125rem',
                  color: 'var(--text-secondary)',
                  lineHeight: 1.7,
                }}>
                  {section.content}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
