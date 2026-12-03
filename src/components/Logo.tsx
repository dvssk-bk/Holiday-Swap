export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="logo">
      <span className="logo-mark" aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none">
          <path
            d="M24 3.5l5.6 13.4L44 24l-14.4 7.1L24 44.5l-5.6-13.4L4 24l14.4-7.1L24 3.5z"
            stroke="currentColor"
            strokeWidth="1.4"
            fill="url(#logoGold)"
          />
          <circle cx="37.5" cy="10" r="1.8" fill="currentColor" />
          <circle cx="10.5" cy="35" r="1.2" fill="currentColor" opacity="0.7" />
          <defs>
            <linearGradient id="logoGold" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
              <stop stopColor="#f4dfa8" />
              <stop offset="0.55" stopColor="#d9b36a" />
              <stop offset="1" stopColor="#a9813f" />
            </linearGradient>
          </defs>
        </svg>
      </span>
      {!compact && (
        <span className="logo-text">
          <span className="logo-title">Тайный Санта</span>
          <span className="logo-caption">магия обмена</span>
        </span>
      )}
    </span>
  )
}
