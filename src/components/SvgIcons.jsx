import React from 'react';

export function PhilippinesFlagIcon({ className = 'w-4 h-3 rounded-[2px] inline-block flex-shrink-0' }) {
  return (
    <svg
      viewBox="0 0 36 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Philippines"
      role="img"
    >
      <rect width="36" height="12" fill="#0038A8" />
      <rect y="12" width="36" height="12" fill="#CE1126" />
      <polygon points="0,0 18,12 0,24" fill="#FFFFFF" />
      <circle cx="6.2" cy="12" r="2.6" fill="#FCD116" />
      <circle cx="2.2" cy="4.2" r="0.9" fill="#FCD116" />
      <circle cx="2.2" cy="19.8" r="0.9" fill="#FCD116" />
      <circle cx="13.5" cy="12" r="0.9" fill="#FCD116" />
    </svg>
  );
}
