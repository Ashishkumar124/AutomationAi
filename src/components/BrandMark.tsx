export function BrandMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="automateBrandGrad" x1="2" y1="2" x2="30" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0284C7" />
          <stop offset="52%" stopColor="#2563EB" />
          <stop offset="100%" stopColor="#1E3A8A" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="28" height="28" rx="8" fill="url(#automateBrandGrad)" />
      <rect x="2.5" y="2.5" width="27" height="27" rx="7.5" stroke="#BAE6FD" strokeOpacity="0.28" />
      <path
        d="M16 8.5L22.5 22.5H19.4L18 19.3H14L12.6 22.5H9.5L16 8.5ZM15.1 16.6H16.9L16 14.3L15.1 16.6Z"
        fill="#FFFFFF"
      />
    </svg>
  );
}
