import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  ArrowRight,
  Coins,
  Gift,
  HeartHandshake,
  RefreshCw,
  Sparkles,
} from 'lucide-react'
import { api } from '../lib/api'
import type { Match } from '../lib/types'
import PageHeader from '../components/PageHeader'
import Avatar from '../components/Avatar'
import EmptyState from '../components/EmptyState'
import MagicReveal from '../components/MagicReveal'
import { formatMoney, plural } from '../lib/utils'

const REVEALED_KEY = 'secret_santa_revealed'

function readRevealed(): Set<string> {
  try {
    const raw = localStorage.getItem(REVEALED_KEY)
    return new Set(raw ? (JSON.parse(raw) as string[]) : [])
  } catch {
    return new Set()
  }
}

export default function Matches() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [activeMatch, setActiveMatch] = useState<Match | null>(null)
  const [revealed, setRevealed] = useState<Set<string>>(() => readRevealed())
  const handledRef = useRef<string | null>(null)

  const matchesQuery = useQuery({
    queryKey: ['matches'],
    queryFn: api.listMatches,
    refetchInterval: 15_000,
  })

  const matches = matchesQuery.data ?? []

  const markRevealed = (matchId: string) => {
    setRevealed((current) => {
      if (current.has(matchId)) return current
      const next = new Set(current)
      next.add(matchId)
      try {
        localStorage.setItem(REVEALED_KEY, JSON.stringify([...next]))
      } catch {
        // Storage might be unavailable — the reveal still works.
      }
      return next
    })
  }

  useEffect(() => {
    const openId = searchParams.get('open')
    if (!openId || !matchesQuery.data) return
    if (handledRef.current === openId) return
    const match = matchesQuery.data.find((item) => item.offerId === openId)
    if (match) {
      handledRef.current = openId
      setActiveMatch(match)
      markRevealed(match.id)
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, matchesQuery.data, setSearchParams])

  const openMagic = (match: Match) => {
    setActiveMatch(match)
    markRevealed(match.id)
  }

  return (
    <div className="container page">
      <PageHeader
        eyebrow="Магия состоялась"
        title="Мои пары"
        description="Здесь живут ваши новогодние совпадения. Откройте карточку, чтобы увидеть контакты и договориться о подарках."
        actions={
          <Link to="/feed" className="btn btn-outline">
            <Gift size={16} />
            В ленту
          </Link>
        }
      />

      {matchesQuery.isLoading ? (
        <div className="match-grid">
          {Array.from({ length: 4 }).map((_, index) => (
            <div className="match-card skeleton-card" key={index}>
              <div className="skeleton skeleton-row" />
              <div className="skeleton skeleton-title" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-tags" />
            </div>
          ))}
        </div>
      ) : matchesQuery.isError ? (
        <EmptyState
          icon={<RefreshCw size={24} />}
          title="Не удалось загрузить пары"
          description="Проверьте соединение и попробуйте снова."
          action={
            <button className="btn btn-outline" onClick={() => matchesQuery.refetch()}>
              <RefreshCw size={16} />
              Повторить
            </button>
          }
        />
      ) : matches.length === 0 ? (
        <EmptyState
          icon={<HeartHandshake size={26} />}
          title="Пока ни одной пары"
          description="Отзовитесь на предложение в ленте. Как только места заполнятся, здесь появится ваша новогодняя пара и контакты для связи."
          action={
            <Link to="/feed" className="btn btn-primary">
              Найти предложение
              <ArrowRight size={16} />
            </Link>
          }
        />
      ) : (
        <>
          <div className="match-grid">
            {matches.map((match) => {
              const isRevealed = revealed.has(match.id)
              return (
                <article className="match-card" key={match.id}>
                  <div className="match-card-top">
                    <span className="match-avatar-wrap">
                      <Avatar
                        name={match.partner.name}
                        id={match.partner.id}
                        src={match.partner.avatarUrl}
                        size={58}
                      />
                      <span className="match-avatar-spark" aria-hidden="true">
                        ✦
                      </span>
                    </span>
                    <div className="match-card-who">
                      <span className="match-kicker">
                        {match.myRole === 'owner' ? 'Ваш подопечный' : 'Ваш Санта'}
                      </span>
                      <h3>{match.partner.name}</h3>
                      <span className="match-city">
                        {match.partner.city || 'Город не указан'}
                      </span>
                    </div>
                    <span className="status-pill status-matched">Пара</span>
                  </div>

                  <div className="match-offer">
                    <Gift size={15} />
                    <span>«{match.offerTitle}»</span>
                  </div>

                  <div className="match-meta">
                    <span>
                      <Coins size={13} />
                      {formatMoney(match.budget)} за подарок
                    </span>
                    <span>
                      {match.giftsCount}{' '}
                      {plural(match.giftsCount, ['подарок', 'подарка', 'подарков'])}
                    </span>
                  </div>

                  <div className="match-about">
                    {match.partner.hobbies || match.partner.favoriteColors || match.partner.characterTraits ? (
                      <p>
                        {[match.partner.hobbies, match.partner.favoriteColors]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    ) : (
                      <p className="is-muted">Загляните в карточку — там контакты и детали.</p>
                    )}
                  </div>

                  <div className="match-footer">
                    <span
                      className={`match-contact-state${match.contact ? ' is-ready' : ''}`}
                    >
                      <span className="pulse-dot" />
                      {match.contact ? 'Контакты доступны' : 'Контакты пока не заполнены'}
                    </span>
                    <button className="btn btn-primary btn-sm" onClick={() => openMagic(match)}>
                      <Sparkles size={15} />
                      {isRevealed ? 'Открыть снова' : 'Открыть магию'}
                    </button>
                  </div>
                </article>
              )
            })}
          </div>

          <div className="feed-footnote">
            <Sparkles size={15} />
            <span>
              Контакты видны только вам и вашей паре. Договоритесь о подарках и не забудьте про
              новогоднее настроение.
            </span>
          </div>
        </>
      )}

      <MagicReveal match={activeMatch} onClose={() => setActiveMatch(null)} />
    </div>
  )
}
