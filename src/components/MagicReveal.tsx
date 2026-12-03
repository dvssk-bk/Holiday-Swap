import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import confetti from 'canvas-confetti'
import {
  Check,
  Copy,
  Gift,
  Heart,
  Link2,
  Phone,
  Send,
  Sparkles,
  X,
} from 'lucide-react'
import { toast } from 'sonner'
import type { Match } from '../lib/types'
import { copyToClipboard, prefersReducedMotion } from '../lib/utils'
import Avatar from './Avatar'

interface MagicRevealProps {
  match: Match | null
  onClose: () => void
}

type Phase = 'summon' | 'reveal'

function burst() {
  const colors = ['#f4dfa8', '#e8c87a', '#8fd6b4', '#ffffff', '#d9b36a']
  confetti({
    particleCount: 110,
    spread: 78,
    startVelocity: 42,
    origin: { x: 0.5, y: 0.62 },
    colors,
    scalar: 1.05,
    zIndex: 1600,
    disableForReducedMotion: true,
  })
  window.setTimeout(() => {
    confetti({
      particleCount: 55,
      angle: 60,
      spread: 60,
      origin: { x: 0.12, y: 0.72 },
      colors,
      zIndex: 1600,
      disableForReducedMotion: true,
    })
    confetti({
      particleCount: 55,
      angle: 120,
      spread: 60,
      origin: { x: 0.88, y: 0.72 },
      colors,
      zIndex: 1600,
      disableForReducedMotion: true,
    })
  }, 220)
}

export default function MagicReveal({ match, onClose }: MagicRevealProps) {
  const [phase, setPhase] = useState<Phase>('summon')
  const [copied, setCopied] = useState<string | null>(null)

  const contactRows = useMemo(() => {
    if (!match?.contact) return []
    const rows: Array<{ key: string; label: string; value: string; href?: string }> = []
    const { telegram, phone, link } = match.contact
    if (telegram) {
      rows.push({
        key: 'telegram',
        label: 'Telegram',
        value: `@${telegram.replace(/^@/, '')}`,
        href: `https://t.me/${telegram.replace(/^@/, '')}`,
      })
    }
    if (phone) {
      rows.push({
        key: 'phone',
        label: 'Телефон',
        value: phone,
        href: `tel:${phone.replace(/[^+\d]/g, '')}`,
      })
    }
    if (link) {
      const href = /^https?:\/\//i.test(link) ? link : `https://${link}`
      rows.push({
        key: 'link',
        label: 'Ссылка',
        value: link.replace(/^https?:\/\//i, ''),
        href,
      })
    }
    return rows
  }, [match])

  useEffect(() => {
    if (!match) return
    setPhase('summon')
    setCopied(null)
    const reduced = prefersReducedMotion()
    const timer = window.setTimeout(
      () => {
        setPhase('reveal')
        if (!reduced) burst()
      },
      reduced ? 250 : 1900,
    )
    return () => window.clearTimeout(timer)
  }, [match])

  useEffect(() => {
    if (!match) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && phase === 'reveal') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [match, phase, onClose])

  if (!match) return null

  const copy = async (key: string, value: string) => {
    try {
      await copyToClipboard(value)
      setCopied(key)
      window.setTimeout(() => setCopied((current) => (current === key ? null : current)), 1800)
    } catch {
      toast.error('Не удалось скопировать')
    }
  }

  const copyAll = async () => {
    const lines = [
      `Тайный Санта — ваша пара: ${match.partner.name}`,
      `Предложение: «${match.offerTitle}»`,
      contactRows.length ? '' : 'Контакты пока не заполнены.',
      ...contactRows.map((row) => `${row.label}: ${row.value}`),
    ]
    await copy(match.id, lines.filter(Boolean).join('\n'))
    toast.success('Контакты скопированы')
  }

  const roleNote =
    match.myRole === 'owner'
      ? `Ваша пара — ${match.partner.name}. Вы готовите подарок; свяжитесь, чтобы обсудить детали.`
      : `Ваша пара — ${match.partner.name}. Напишите первым(ой) — так теплее.`

  return createPortal(
    <div className={`magic-overlay${phase === 'reveal' ? ' is-revealed' : ''}`}>
      <div className="magic-aurora" aria-hidden="true" />
      <div className="magic-stars" aria-hidden="true">
        {Array.from({ length: 22 }).map((_, index) => (
          <span
            key={index}
            style={{
              left: `${(index * 37) % 100}%`,
              top: `${(index * 53) % 100}%`,
              animationDelay: `${(index % 7) * 0.35}s`,
              animationDuration: `${3 + (index % 5)}s`,
            }}
          />
        ))}
      </div>

      {phase === 'reveal' && (
        <button className="magic-close" onClick={onClose} aria-label="Закрыть">
          <X size={20} />
        </button>
      )}

      {phase === 'summon' ? (
        <div className="magic-summon">
          <div className="magic-orb" aria-hidden="true">
            <span className="magic-ring magic-ring-1" />
            <span className="magic-ring magic-ring-2" />
            <span className="magic-ring magic-ring-3" />
            <Gift size={42} />
          </div>
          <span className="magic-kicker">Звёзды уже сошлись</span>
          <h2>Магия в пути…</h2>
          <p>Секунда — и мы откроем вашу пару</p>
        </div>
      ) : (
        <div className="magic-reveal">
          <span className="magic-kicker">Ваша пара найдена</span>

          <div className="magic-couple">
            <span className="magic-avatar-halo">
              <Avatar
                name={match.partner.name}
                id={match.partner.id}
                src={match.partner.avatarUrl}
                size={86}
              />
            </span>
            <span className="magic-heart" aria-hidden="true">
              <Heart size={16} fill="currentColor" />
            </span>
          </div>

          <h2 className="magic-name">{match.partner.name}</h2>
          <p className="magic-sub">
            {match.partner.city ? `${match.partner.city} · ` : ''}
            {match.myRole === 'owner' ? 'ваш подопечный' : 'ваш Санта'}
          </p>

          <p className="magic-role-note">{roleNote}</p>

          <div className="magic-offer-line">
            <Gift size={15} />
            <span>
              «{match.offerTitle}» · {match.budget.toLocaleString('ru-RU')} ₽ за подарок
            </span>
          </div>

          <div className="magic-contact-card">
            <div className="magic-contact-head">
              <h3>Контакты для связи</h3>
              {match.contact?.preferred && (
                <span className="magic-preferred">Удобнее: {match.contact.preferred}</span>
              )}
            </div>

            {contactRows.length === 0 ? (
              <p className="magic-no-contacts">
                {match.partner.name} пока не добавил(а) контакты. Загляните в профиль чуть позже —
                магия никуда не исчезнет.
              </p>
            ) : (
              <ul className="magic-contacts">
                {contactRows.map((row) => (
                  <li key={row.key}>
                    <span className="magic-contact-icon">
                      {row.key === 'telegram' ? (
                        <Send size={16} />
                      ) : row.key === 'phone' ? (
                        <Phone size={16} />
                      ) : (
                        <Link2 size={16} />
                      )}
                    </span>
                    <span className="magic-contact-text">
                      <span className="magic-contact-label">{row.label}</span>
                      <a
                        href={row.href}
                        target="_blank"
                        rel="noreferrer"
                        className="magic-contact-value"
                      >
                        {row.value}
                      </a>
                    </span>
                    <button
                      className="magic-copy"
                      onClick={() => copy(row.key, row.value)}
                      aria-label={`Скопировать ${row.label}`}
                    >
                      {copied === row.key ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {contactRows.length > 0 && (
              <button className="btn btn-outline btn-sm magic-copy-all" onClick={copyAll}>
                {copied === match.id ? <Check size={15} /> : <Copy size={15} />}
                Скопировать все контакты
              </button>
            )}
          </div>

          {(match.partner.hobbies || match.partner.favoriteColors) && (
            <div className="magic-about">
              {match.partner.hobbies && (
                <p>
                  <span>Увлечения</span>
                  {match.partner.hobbies}
                </p>
              )}
              {match.partner.favoriteColors && (
                <p>
                  <span>Любимые цвета</span>
                  {match.partner.favoriteColors}
                </p>
              )}
            </div>
          )}

          <button className="btn btn-primary magic-done" onClick={onClose}>
            <Sparkles size={16} />
            Готово, идём дарить
          </button>
        </div>
      )}
    </div>,
    document.body,
  )
}
