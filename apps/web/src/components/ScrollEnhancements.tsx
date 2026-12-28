import React, { useEffect, useState } from 'react';

export const ScrollEnhancements: React.FC = () => {
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const docHeight =
        document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
      setProgress(pct);
      setShowTop(scrollTop > 300);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      {/* Top Scroll Progress Bar */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: `${progress}%`,
          height: '3px',
          background: 'linear-gradient(90deg, #0A5BFF 0%, #00C8FF 100%)',
          zIndex: 100020,
          transition: 'width 0.08s linear',
          pointerEvents: 'none',
        }}
      />

      {/* Scroll-to-Top Arrow Button */}
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Lên đầu trang"
          title="Lên đầu trang"
          style={{
            position: 'fixed',
            bottom: '102px',
            right: '38px',
            width: '44px',
            height: '44px',
            borderRadius: '50%',
            backgroundColor: '#0E1320',
            color: '#FFFFFF',
            border: '1.5px solid rgba(255,255,255,0.2)',
            boxShadow: '0 6px 20px rgba(0,0,0,0.22)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            zIndex: 100004,
            fontSize: '16px',
          }}
        >
          <i className="fa-solid fa-arrow-up"></i>
        </button>
      )}
    </>
  );
};
