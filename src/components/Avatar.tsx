import { avatarBackground, initials } from '../lib/utils'

interface AvatarProps {
  name: string
  id?: string
  src?: string | null
  size?: number
  className?: string
}

export default function Avatar({ name, id, src, size = 44, className }: AvatarProps) {
  return (
    <span
      className={`avatar${src ? ' has-image' : ''}${className ? ` ${className}` : ''}`}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.34),
        background: avatarBackground(id || name),
      }}
      aria-hidden="true"
    >
      {src ? <img src={src} alt="" loading="lazy" /> : initials(name)}
    </span>
  )
}
