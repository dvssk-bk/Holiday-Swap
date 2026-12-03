export function plural(n: number, forms: [string, string, string]): string {
  const abs = Math.abs(n) % 100
  const last = abs % 10
  if (abs > 10 && abs < 20) return forms[2]
  if (last > 1 && last < 5) return forms[1]
  if (last === 1) return forms[0]
  return forms[2]
}

export function formatMoney(value: number): string {
  return `${new Intl.NumberFormat('ru-RU').format(value)} ₽`
}

export function formatDate(iso: string): string {
  const date = new Date(iso)
  const now = new Date()
  const sameYear = date.getFullYear() === now.getFullYear()
  return new Intl.DateTimeFormat('ru-RU', {
    day: 'numeric',
    month: 'long',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(date)
}

export function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return 'только что'
  if (minutes < 60) return `${minutes} ${plural(minutes, ['минуту', 'минуты', 'минут'])} назад`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} ${plural(hours, ['час', 'часа', 'часов'])} назад`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} ${plural(days, ['день', 'дня', 'дней'])} назад`
  return formatDate(iso)
}

const ERROR_MAP: Record<string, string> = {
  'Invalid login credentials': 'Неверный email или пароль',
  'Email not confirmed': 'Сначала подтвердите почту — мы отправили письмо со ссылкой.',
  'User already registered': 'Пользователь с таким email уже зарегистрирован',
  'Password should be at least 6 characters': 'Пароль должен быть не короче 6 символов',
  'Unable to validate email address: invalid format': 'Проверьте формат email',
  'Email rate limit exceeded': 'Слишком много попыток. Попробуйте чуть позже.',
  'New password should be different from the old password':
    'Новый пароль должен отличаться от старого',
  offer_full: 'Все места уже заняты',
  already_claimed: 'Вы уже отозвались на это предложение',
  own_offer: 'Это ваше собственное предложение',
  offer_closed: 'Предложение уже закрыто',
  offer_not_found: 'Предложение не найдено',
  not_authenticated: 'Нужно войти в аккаунт',
  profile_not_found: 'Сначала заполните профиль',
  avatar_not_image: 'Выберите изображение',
  avatar_process_failed: 'Не удалось обработать фото. Попробуйте JPG или PNG.',
  'Bucket not found': 'Хранилище аватаров не настроено. Запустите SQL-схему проекта.',
  'Payload too large': 'Фото слишком большое',
  'exceeded the maximum allowed size': 'Фото слишком большое',
  'invalid mime type': 'Поддерживаются только изображения JPG, PNG или WebP',
  'Failed to fetch': 'Нет соединения с сервером. Проверьте интернет.',
}

export function humanizeError(error: unknown): string {
  const raw =
    error instanceof Error
      ? error.message
      : typeof error === 'string'
        ? error
        : typeof error === 'object' && error && 'message' in error
          ? String((error as { message: unknown }).message)
          : ''

  for (const key of Object.keys(ERROR_MAP)) {
    if (raw.toLowerCase().includes(key.toLowerCase())) return ERROR_MAP[key]
  }
  if (raw.toLowerCase().includes('row-level security')) {
    return 'Недостаточно прав для этого действия'
  }
  return raw || 'Что-то пошло не так. Попробуйте ещё раз.'
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

const AVATAR_PALETTES = [
  ['#e8c87a', '#1f6f5c'],
  ['#8fd6b4', '#173b4a'],
  ['#f0b8a0', '#5b2a4a'],
  ['#a9c7ff', '#22314f'],
  ['#e8c87a', '#5a3e1b'],
  ['#c6b6ff', '#2a2350'],
]

export function avatarBackground(seed: string): string {
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  const [a, b] = AVATAR_PALETTES[hash % AVATAR_PALETTES.length]
  return `linear-gradient(135deg, ${a} 0%, ${b} 100%)`
}

export function cx(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(' ')
}

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text)
  }
  const area = document.createElement('textarea')
  area.value = text
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  document.execCommand('copy')
  document.body.removeChild(area)
  return Promise.resolve()
}
