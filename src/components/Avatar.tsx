import { avatarBackground, initials } from '../lib/utils'

interface AvatarProps {
  name: string
  id?: string
  size?: number
  className?: string
}

export default function Avatar({ name, id, size = 44, className }: AvatarProps) {
  return (
    <span
      className={`avatar${className ? ` ${className}` : ''}`}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.34),
        background: avatarBackground(id || name),
      }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  )
}
