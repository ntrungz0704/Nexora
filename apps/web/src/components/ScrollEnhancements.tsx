import React, { useEffect, useState } from 'react';

export const ScrollEnhancements: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop =
        window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
      const docHeight =
        Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) -
        document.documentElement.clientHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      setProgress(pct);
      setShowTop(scrollTop > 220);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  return (
    <>
      {/* Top Scroll Progress Bar Track + Fill */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          backgroundColor: 'rgba(10, 91, 255, 0.12)',
          zIndex: 100020,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: '100%',
            background: 'linear-gradient(90deg, #0A5BFF 0%, #00C8FF 100%)',
            transition: 'width 0.08s linear',
            boxShadow: '0 0 8px rgba(10, 91, 255, 0.5)',
          }}
        />
      </div>

      {/* Scroll-to-Top Arrow Button */}
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Lên đầu trang"
          title="Lên đầu trang"
          style={{
            position: 'fixed',
            bottom: '100px',
            right: '28px',
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            backgroundColor: '#0A5BFF',
            color: '#FFFFFF',
            border: '2px solid rgba(255,255,255,0.85)',
            boxShadow: '0 6px 20px rgba(10, 91, 255, 0.38)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 100004,
            fontSize: '18px',
            fontWeight: 700,
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 19V5" />
            <path d="m5 12 7-7 7 7" />
          </svg>
        </button>
      )}
    </>
  );
};
