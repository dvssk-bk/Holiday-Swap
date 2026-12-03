import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  Gift,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
  Users,
} from 'lucide-react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/PageHeader'
import OfferCard from '../components/OfferCard'
import EmptyState from '../components/EmptyState'

type Filter = 'all' | 'open' | 'claims' | 'mine'

const FILTERS: Array<{ key: Filter; label: string }> = [
  { key: 'all', label: 'Все' },
  { key: 'open', label: 'Открытые' },
  { key: 'claims', label: 'Мои отклики' },
  { key: 'mine', label: 'Мои предложения' },
]

export default function Feed() {
  const { user } = useAuth()
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')

  const offersQuery = useQuery({
    queryKey: ['offers'],
    queryFn: api.listOffers,
    refetchInterval: 12_000,
  })
  const statsQuery = useQuery({
    queryKey: ['stats'],
    queryFn: api.getStats,
    refetchInterval: 30_000,
  })

  const offers = offersQuery.data ?? []
  const stats = statsQuery.data

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase()
    return offers.filter((offer) => {
      if (filter === 'open' && offer.status !== 'open') return false
      if (filter === 'claims' && !offer.myClaim) return false
      if (filter === 'mine' && offer.ownerId !== user?.id) return false
      if (!normalized) return true
      return (
        offer.title.toLowerCase().includes(normalized) ||
        (offer.owner?.name ?? '').toLowerCase().includes(normalized)
      )
    })
  }, [offers, filter, query, user?.id])

  const counts = useMemo(
    () => ({
      all: offers.length,
      open: offers.filter((offer) => offer.status === 'open').length,
      claims: offers.filter((offer) => offer.myClaim).length,
      mine: offers.filter((offer) => offer.ownerId === user?.id).length,
    }),
    [offers, user?.id],
  )

  return (
    <div className="container page">
      <PageHeader
        eyebrow="Новогодняя лента"
        title="Найдите своих людей"
        description="Выберите предложение, которое откликается, и отзовитесь. Когда места заполнятся, магия откроет контакты."
        actions={
          <Link to="/offers/new" className="btn btn-primary">
            <Plus size={17} />
            Создать предложение
          </Link>
        }
      />

      <div className="stats-strip">
        <div className="stat">
          <span className="stat-icon">
            <Users size={17} />
          </span>
          <div>
            <strong>{stats?.participants ?? '—'}</strong>
            <span>участников</span>
          </div>
        </div>
        <span className="stat-divider" />
        <div className="stat">
          <span className="stat-icon">
            <Sparkles size={17} />
          </span>
          <div>
            <strong>{stats?.openOffers ?? '—'}</strong>
            <span>открыто сейчас</span>
          </div>
        </div>
        <span className="stat-divider" />
        <div className="stat">
          <span className="stat-icon">
            <Gift size={17} />
          </span>
          <div>
            <strong>{stats?.gifts ?? '—'}</strong>
            <span>подарков в игре</span>
          </div>
        </div>
        <span className="stat-note">
          <span className="pulse-dot" />
          Обновляется вживую
        </span>
      </div>

      <div className="feed-toolbar">
        <div className="filter-chips">
          {FILTERS.map((item) => (
            <button
              key={item.key}
              className={`chip${filter === item.key ? ' is-active' : ''}`}
              onClick={() => setFilter(item.key)}
            >
              {item.label}
              <span className="chip-count">{counts[item.key]}</span>
            </button>
          ))}
        </div>
        <div className="search-box">
          <Search size={16} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Поиск по названию или имени"
            aria-label="Поиск предложений"
          />
        </div>
      </div>

      {offersQuery.isLoading ? (
        <div className="offer-grid">
          {Array.from({ length: 6 }).map((_, index) => (
            <div className="offer-card skeleton-card" key={index}>
              <div className="skeleton skeleton-row" />
              <div className="skeleton skeleton-title" />
              <div className="skeleton skeleton-line" />
              <div className="skeleton skeleton-line short" />
              <div className="skeleton skeleton-tags" />
              <div className="skeleton skeleton-row" />
            </div>
          ))}
        </div>
      ) : offersQuery.isError ? (
        <EmptyState
          icon={<RefreshCw size={24} />}
          title="Не удалось загрузить ленту"
          description="Проверьте соединение и попробуйте ещё раз."
          action={
            <button className="btn btn-outline" onClick={() => offersQuery.refetch()}>
              <RefreshCw size={16} />
              Повторить
            </button>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Gift size={24} />}
          title={query ? 'Ничего не нашлось' : 'Здесь пока тихо'}
          description={
            filter === 'mine'
              ? 'Вы ещё не выкладывали предложений. Самое время начать — Новый год уже близко.'
              : filter === 'claims'
                ? 'Вы пока не отзывались. Загляните в ленту и найдите то, что откликается.'
                : query
                  ? 'Попробуйте изменить запрос или выбрать другой фильтр.'
                  : 'Станьте первым: предложите подарки и задайте тон новогоднему обмену.'
          }
          action={
            filter === 'mine' || filter === 'all' ? (
              <Link to="/offers/new" className="btn btn-primary">
                <Plus size={16} />
                Создать предложение
              </Link>
            ) : (
              <button className="btn btn-outline" onClick={() => setFilter('all')}>
                Показать все
              </button>
            )
          }
        />
      ) : (
        <div className="offer-grid">
          {filtered.map((offer) => (
            <OfferCard key={offer.id} offer={offer} />
          ))}
        </div>
      )}

      <div className="feed-footnote">
        <Sparkles size={15} />
        <span>
          Совет: в описании предложения расскажите, какие подарки вам нравятся — так вашей паре
          будет проще попасть в точку.
        </span>
      </div>
    </div>
  )
}
