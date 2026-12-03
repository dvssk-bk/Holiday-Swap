import Logo from './Logo'

export default function Splash() {
  return (
    <div className="splash">
      <div className="splash-star" aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none">
          <path
            d="M24 4l5.3 12.7L42 24l-12.7 7.3L24 44l-5.3-12.7L6 24l12.7-7.3L24 4z"
            stroke="currentColor"
            strokeWidth="1.2"
            fill="rgba(232,200,122,0.08)"
          />
        </svg>
      </div>
      <div className="splash-logo">
        <Logo />
      </div>
      <p className="splash-text">Зажигаем огни…</p>
    </div>
  )
}
