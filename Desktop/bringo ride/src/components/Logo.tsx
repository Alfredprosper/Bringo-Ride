import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  showText = true,
}) => {
  // Size mappings
  const dimensions = {
    sm: { iconWidth: 28, iconHeight: 28, textClass: 'text-base font-bold' },
    md: { iconWidth: 40, iconHeight: 40, textClass: 'text-2xl font-bold' },
    lg: { iconWidth: 64, iconHeight: 64, textClass: 'text-4xl font-extrabold' },
    xl: { iconWidth: 110, iconHeight: 110, textClass: 'text-6xl font-black' },
  };

  const currentSize = dimensions[size];

  return (
    <div className={`flex items-center gap-3 select-none ${className}`} id="bringo-ride-logo-container">
      {/* Precision Vector Bringo Ride Graphic */}
      <svg
        width={currentSize.iconWidth}
        height={currentSize.iconHeight}
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-md transition-transform duration-300 hover:scale-105"
        id="bringo-ride-logo-graphic"
      >
        {/* Signal Waves (Top Right) */}
        <path
          d="M74 24C83.5 27 91.5 35 94.5 44.5"
          stroke="#FACC15"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M79 13C93 17 104 28 108 42"
          stroke="#FACC15"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="2 1"
        />
        <path
          d="M84 2C102.5 8 116.5 22 122.5 40"
          stroke="#FACC15"
          strokeWidth="4"
          strokeLinecap="round"
          opacity="0.8"
        />

        {/* Outer Circular/Teardrop Frame (Marker Pin) */}
        {/* Yellow Top Arch */}
        <path
          d="M17 52C17 29.3563 35.3563 11 58 11C80.6437 11 99 29.3563 99 52C99 64.2 93.6 75.1 85 82.5L58 115L17 52Z"
          fill="url(#pinGradient)"
        />

        {/* Custom Blue Base (Ocean/Marina Bottom Waves of Pin) */}
        <path
          d="M17 52C17 74.6437 35.3563 93 58 93C80.6437 93 99 74.6437 99 52C94 56.5 86 60.5 76.5 61C59.5 61.9 44.5 54.5 31.5 56.5C24.5 57.5 20.2 60 17 62.5V52Z"
          fill="url(#blueBaseGradient)"
        />

        {/* White Inner Badge for Car silhouette */}
        <circle cx="58" cy="46" r="23" fill="#FFFFFF" opacity="0.95" />

        {/* White Car Silhouette seen from the front with precise geometry */}
        <g transform="translate(42, 33)">
          {/* Car Cabin */}
          <path
            d="M8 8.5C9.5 4 12 1.5 16 1.5C20 1.5 22.5 4 24 8.5H8Z"
            fill="#1E293B"
          />
          {/* Car Body Base */}
          <path
            d="M2 10.5C2 9.5 2.8 9 3.8 9H28.2C29.2 9 30 9.5 30 10.5L29 17C29 18 28.2 18.5 27.2 18.5H4.8C3.8 18.5 3 18 3 17L2 10.5Z"
            fill="#1E293B"
          />
          {/* Headlights */}
          <circle cx="6" cy="12.5" r="1.5" fill="#FACC15" />
          <circle cx="26" cy="12.5" r="1.5" fill="#FACC15" />
          {/* Windshield divider representation */}
          <path d="M15 2.5V8.5" stroke="#FFFFFF" strokeWidth="0.8" />
          {/* Tires */}
          <rect x="5" y="18.5" width="4" height="2.5" rx="1" fill="#0F172A" />
          <rect x="23" y="18.5" width="4" height="2.5" rx="1" fill="#0F172A" />
        </g>

        {/* Gradients Specs */}
        <defs>
          <linearGradient id="pinGradient" x1="58" y1="11" x2="58" y2="115" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FACC15" />
            <stop offset="70%" stopColor="#EAB308" />
            <stop offset="100%" stopColor="#CA8A04" />
          </linearGradient>
          <linearGradient id="blueBaseGradient" x1="58" y1="52" x2="58" y2="93" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="40%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#1E3A8A" />
          </linearGradient>
        </defs>
      </svg>

      {/* Stylized Text Elements Matching Logo Layout */}
      {showText && (
        <div className="flex flex-col select-none" id="bringo-ride-logo-text">
          {/* Elegant outline font resembling "Bringo" */}
          <span
            className={`${
              size === 'sm' ? 'text-lg' : size === 'md' ? 'text-2xl' : size === 'lg' ? 'text-4xl' : 'text-6xl'
            } font-sans font-bold tracking-tight text-white flex items-center`}
            style={{
              textShadow: '0 0 1px rgba(255,255,255,0.7), 0 2px 4px rgba(0,0,0,0.5)',
            }}
          >
            Bringo
          </span>
          {/* Yellow styled "Ride" with horizontal golden accents flanking it */}
          <div className="flex items-center gap-1.5 w-full">
            <div className="h-[1px] bg-yellow-400 flex-grow rounded"></div>
            <span
              className={`${
                size === 'sm' ? 'text-[10px]' : size === 'md' ? 'text-[13px]' : size === 'lg' ? 'text-lg' : 'text-2xl'
              } text-yellow-400 font-extrabold tracking-widest uppercase font-mono`}
            >
              Ride
            </span>
            <div className="h-[1px] bg-yellow-400 flex-grow rounded"></div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Logo;
