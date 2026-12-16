interface BrandLogoProps {
  className?: string
}

export function BrandLogo({ className = 'h-6 w-6' }: BrandLogoProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      {/* Radiant light rays */}
      <path
        d="M32 4.5 V8 M13 13 L16.2 16.2 M51 13 L47.8 16.2 M7 32 H11.5 M52.5 32 H57 M14 47 L17 44 M50 47 L47 44"
        stroke="#fde68a"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeOpacity="0.8"
      />
      {/* Subtle outer halo */}
      <circle
        cx="32"
        cy="33"
        r="21"
        stroke="#f59e0b"
        strokeOpacity="0.22"
        strokeWidth="1.4"
      />
      {/* Top hanging ring */}
      <circle cx="32" cy="11" r="2.2" stroke="#fde68a" strokeWidth="1.8" />
      {/* Lantern pointed dome crown */}
      <path
        d="M21 23 C23 16.5, 28.5 14, 32 13 C35.5 14, 41 16.5, 43 23 Z"
        fill="#f59e0b"
        stroke="#fde68a"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {/* Lantern body */}
      <path
        d="M20.5 23 H43.5 L40.5 43.5 C39.8 46.8, 36.2 49, 32 49.5 C27.8 49, 24.2 46.8, 23.5 43.5 Z"
        fill="#0f172a"
        stroke="#f59e0b"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Inner arch lattice accents */}
      <path
        d="M27.5 23.5 V46.5 M36.5 23.5 V46.5"
        stroke="#f59e0b"
        strokeOpacity="0.28"
        strokeWidth="1.2"
      />
      {/* Luminous outer flame */}
      <path
        d="M32 25.5 C35.6 30.3, 37.2 34, 37.2 37.2 C37.2 40.4, 34.9 42.8, 32 42.8 C29.1 42.8, 26.8 40.4, 26.8 37.2 C26.8 34, 28.4 30.3, 32 25.5 Z"
        fill="#fbbf24"
      />
      {/* Inner white-gold flame core */}
      <path
        d="M32 30.8 C33.9 33.7, 34.6 36, 34.6 37.8 C34.6 39.6, 33.4 41, 32 41 C30.6 41, 29.4 39.6, 29.4 37.8 C29.4 36, 30.1 33.7, 32 30.8 Z"
        fill="#fef3c7"
      />
      {/* Lantern pedestal base */}
      <path
        d="M25.5 49.5 H38.5 L36.5 53.5 H27.5 Z"
        fill="#d97706"
        stroke="#fde68a"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M22.5 55 H41.5"
        stroke="#f59e0b"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  )
}
