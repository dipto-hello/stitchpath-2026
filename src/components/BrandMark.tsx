export function BrandMark({ className = 'w-7 h-7' }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect width="32" height="32" rx="6" fill="#141B29" />
      <path d="M7 9.5H25M7 22.5H25" stroke="#F7F5F0" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M10.5 12V20M21.5 12V20" stroke="#F7F5F0" strokeWidth="1.6" strokeLinecap="round" opacity="0.85" />
      <path
        d="M10.5 14.8C13.6 14.8 14.3 17.4 16 17.4C17.7 17.4 18.4 14.8 21.5 14.8"
        stroke="#E06D44"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="16" cy="17.4" r="1.9" fill="#E06D44" />
    </svg>
  );
}
