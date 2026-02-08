import React from 'react';

const Logo = ({ size = 'medium', showText = true, variant = 'dark' }) => {
  const sizes = {
    small: { width: 32, height: 32, fontSize: '0.9rem' },
    medium: { width: 48, height: 48, fontSize: '1.2rem' },
    large: { width: 64, height: 64, fontSize: '1.8rem' },
  };

  const { width, height, fontSize } = sizes[size];
  
  // Color schemes based on variant
  const colors = {
    dark: {
      main: '#667eea',
      accent: '#764ba2',
      text: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      subtitle: '#666',
      strokeColor: '#667eea',
    },
    light: {
      main: '#ffffff',
      accent: '#ffffff',
      text: 'white',
      subtitle: '#f0f0f0',
      strokeColor: '#ffffff',
    }
  };

  const scheme = colors[variant] || colors.dark;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <svg
        width={width}
        height={height}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Briefcase - Minimalist Design */}
        
        {/* Main body */}
        <rect
          x="14"
          y="26"
          width="36"
          height="26"
          rx="2"
          stroke={scheme.main}
          strokeWidth="2"
          fill="none"
        />

        {/* Handle arc */}
        <path
          d="M 24 26 Q 24 16 32 16 Q 40 16 40 26"
          stroke={scheme.main}
          strokeWidth="2"
          fill="none"
          strokeLinecap="round"
        />

        {/* Lock detail in center */}
        <g opacity="0.6">
          <circle cx="32" cy="39" r="2" fill={scheme.main} />
          <rect x="30" y="35" width="4" height="6" rx="0.5" fill="none" stroke={scheme.main} strokeWidth="1.5" />
        </g>
      </svg>

      {showText && (
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div
            style={{
              fontSize: fontSize,
              fontWeight: 900,
              color: variant === 'light' ? 'white' : scheme.text.includes('gradient') ? variant === 'light' ? 'white' : '#667eea' : scheme.text,
              background: variant === 'light' ? 'none' : scheme.text,
              WebkitBackgroundClip: variant === 'light' ? 'unset' : 'text',
              WebkitTextFillColor: variant === 'light' ? 'unset' : 'transparent',
              backgroundClip: variant === 'light' ? 'unset' : 'text',
              margin: 0,
              lineHeight: '1',
              letterSpacing: '-0.5px',
              textShadow: variant === 'light' ? 'none' : 'none',
            }}
          >
            NokriBazar
          </div>
          <div
            style={{
              fontSize: '0.65rem',
              color: variant === 'light' ? 'rgba(255,255,255,0.9)' : scheme.subtitle,
              fontWeight: '600',
              letterSpacing: '0.5px',
              margin: '2px 0 0 0',
            }}
          >
            নোকরী বাজার
          </div>
        </div>
      )}}
    </div>
  );
};

export default Logo;
