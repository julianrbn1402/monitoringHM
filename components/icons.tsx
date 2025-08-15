import React from 'react';

export const MonitoringHmIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    viewBox="0 0 64 64"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <defs>
      <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{stopColor: '#818CF8', stopOpacity:1}} />
        <stop offset="100%" style={{stopColor: '#67E8F9', stopOpacity:1}} />
      </linearGradient>
    </defs>
    {/* Gauge background arc */}
    <path d="M 52 52 A 28 28 0 1 0 12 52" fill="none" stroke="url(#grad1)" strokeWidth="6" strokeLinecap="round" />
    
    {/* Needle */}
    <line x1="32" y1="32" x2="16" y2="16" stroke="#F472B6" strokeWidth="4" strokeLinecap="round">
        <animateTransform attributeName="transform"
                          type="rotate"
                          from="-30 32 32"
                          to="120 32 32"
                          dur="3s"
                          repeatCount="indefinite"
                          />
    </line>

    {/* Needle base */}
    <circle cx="32" cy="32" r="5" fill="#67E8F9" stroke="#1E293B" strokeWidth="2" />
  </svg>
);


export const TruckIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="currentColor"
    {...props}
  >
    <path d="M18.92,8.01H17.5V5.73A1.73,1.73,0,0,0,15.77,4H5.23A1.73,1.73,0,0,0,3.5,5.73V15.27A1.73,1.73,0,0,0,5.23,17H6.94a3,3,0,0,0,5.92,0h2.32a3,3,0,0,0,5.92,0h.78a.75.75,0,0,0,.75-.75V8.76A.75.75,0,0,0,18.92,8.01Zm-3,7.49a1.5,1.5,0,1,1-1.5-1.5A1.5,1.5,0,0,1,15.92,15.5Zm-7,0a1.5,1.5,0,1,1-1.5-1.5A1.5,1.5,0,0,1,8.92,15.5ZM5,15.27V5.73A.23.23,0,0,1,5.23,5.5H15.77a.23.23,0,0,1,.23.23V8.01H12.5a1.73,1.73,0,0,0-1.72,1.73v4.06a.75.75,0,0,0,.75.75h.23A3,3,0,0,0,8.94,14h-.71V10.25a.25.25,0,0,1,.25-.25H15v1.25a.75.75,0,0,0,.75.75h2.42v1.5H18.15a3,3,0,0,0-2.81,1.5H12.86a3,3,0,0,0-2.81-1.5H5Z" />
  </svg>
);

export const DownloadIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 8.25L12 12.75m0 0L7.5 8.25M12 12.75V3" />
    </svg>
);

export const RocketIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" />
  </svg>
);