export default function InboxAegisLogo({ size = 36, className = "" }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width={size}
      height={size}
      fill="none"
      role="img"
      aria-label="InboxAegis Logo"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient
          id="ia-sidebar-shield-grad"
          x1="12"
          y1="6"
          x2="52"
          y2="58"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="55%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
        <linearGradient
          id="ia-sidebar-bg-grad"
          x1="32"
          y1="4"
          x2="32"
          y2="60"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#0F172A" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
      </defs>
      <path
        d="M32 4L10 12.5V29.5C10 43.8 19.4 55.6 32 60C44.6 55.6 54 43.8 54 29.5V12.5L32 4Z"
        fill="url(#ia-sidebar-bg-grad)"
        stroke="url(#ia-sidebar-shield-grad)"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <path
        d="M32 9L14.5 15.8V29.5C14.5 41.2 22 50.8 32 54.8C42 50.8 49.5 41.2 49.5 29.5V15.8L32 9Z"
        fill="#10B981"
        fillOpacity="0.12"
      />
      <rect
        x="18.5"
        y="22.5"
        width="27"
        height="19"
        rx="2.5"
        fill="#0F172A"
        stroke="#10B981"
        strokeWidth="2.5"
      />
      <path
        d="M19.5 24L32 33.5L44.5 24"
        stroke="#34D399"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="33.5" r="1.8" fill="#F8FAFC" />
    </svg>
  );
}
