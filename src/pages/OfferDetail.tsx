import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Check,
  Coins,
  Gift,
  HeartHandshake,
  Loader2,
  MapPin,
  Palette,
  RefreshCw,
  Smile,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react'
import { toast } from 'sonner'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import Avatar from '../components/Avatar'
import EmptyState from '../components/EmptyState'
import Modal from '../components/Modal'
import { formatMoney, humanizeError, plural, timeAgo } from '../lib/utils'

export default function OfferDetail() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [message, setMessage] = useState('')
  const [claimBusy, setClaimBusy] = useState(false)
  const [claimError, setClaimError] = useState<string | null>(null)
  const [confirmCancel, setConfirmCancel] = useState(false)
  const [cancelBusy, setCancelBusy] = useState(false)

  const offerQuery = useQuery({
    queryKey: ['offer', id],
    queryFn: () => api.getOffer(id!),
    enabled: Boolean(id),
    refetchInterval: 12_000,
  })

  const offer = offerQuery.data
  const isOwner = Boolean(offer && user && offer.ownerId === user.id)
  const remaining = offer ? Math.max(0, offer.giftsCount - offer.claimedCount) : 0

  const refreshAll = async (offerId: string) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['offer', offerId] }),
      queryClient.invalidateQueries({ queryKey: ['offers'] }),
      queryClient.invalidateQueries({ queryKey: ['matches'] }),
      queryClient.invalidateQueries({ queryKey: ['stats'] }),
    ])
  }

  const claim = async (event: FormEvent) => {
    event.preventDefault()
    if (!offer) return
    setClaimError(null)
    setClaimBusy(true)
    try {
      const result = await api.claimOffer(offer.id, message)
      await refreshAll(offer.id)
      if (result.matched) {
        toast.success('Звёзды сошлись! Открываем магию…')
        navigate(`/matches?open=${offer.id}`)
      } else {
        toast.success('Вы отозвались. Будем ждать остальных!')
        setMessage('')
      }
    } catch (error) {
      setClaimError(humanizeError(error))
    } finally {
      setClaimBusy(false)
    }
  }

  const cancel = async () => {
    if (!offer) return
    setCancelBusy(true)
    try {
      await api.cancelOffer(offer.id)
      await refreshAll(offer.id)
      setConfirmCancel(false)
      toast.success('Предложение отменено')
    } catch (error) {
      toast.error(humanizeError(error))
    } finally {
      setCancelBusy(false)
    }
  }

  if (offerQuery.isLoading) {
    return (
      <div className="container page">
        <div className="detail-skeleton">
          <div className="skeleton skeleton-title" />
          <div className="skeleton skeleton-line" />
          <div className="skeleton skeleton-line short" />
          <div className="skeleton skeleton-block" />
        </div>
      </div>
    )
  }

  if (offerQuery.isError || !offer) {
    return (
      <div className="container page">
        <EmptyState
          icon={<RefreshCw size={24} />}
          title="Предложение не найдено"
          description="Возможно, его отменили или ссылка устарела."
          action={
            <Link to="/feed" className="btn btn-primary">
              <ArrowLeft size={16} />
              Вернуться в ленту
            </Link>
          }
        />
      </div>
    )
  }

  const status =
    offer.status === 'matched'
      ? { label: 'Пара найдена', tone: 'matched' }
      : offer.status === 'cancelled'
        ? { label: 'Отменено', tone: 'cancelled' }
        : isOwner
          ? { label: 'Ваше предложение', tone: 'mine' }
          : offer.myClaim
            ? { label: 'Вы откликнулись', tone: 'claimed' }
            : { label: 'Открыто', tone: 'open' }

  const owner = offer.owner
  const canClaim = offer.status === 'open' && !isOwner && !offer.myClaim && remaining > 0

  return (
    <div className="container page">
      <Link to="/feed" className="back-link">
        <ArrowLeft size={15} />
        К ленте
      </Link>

      <div className="offer-detail-layout">
        <div className="offer-detail-main">
          <article className="panel offer-hero">
            <div className="offer-hero-top">
              <div className="offer-owner">
                <Avatar
                  name={owner?.name ?? 'Участник'}
                  id={offer.ownerId}
                  src={owner?.avatarUrl}
                  size={46}
                />
                <div className="offer-owner-text">
                  <span className="offer-owner-name">{owner?.name ?? 'Участник'}</span>
                  <span className="offer-owner-meta">
                    {owner?.city ? `${owner.city} · ` : ''}
                    {timeAgo(offer.createdAt)}
                  </span>
                </div>
              </div>
              <span className={`status-pill status-${status.tone}`}>{status.label}</span>
            </div>

            <h1 className="offer-hero-title">{offer.title}</h1>
            {offer.description && <p className="offer-hero-desc">{offer.description}</p>}

            <div className="detail-metrics">
              <div className="detail-metric">
                <span className="detail-metric-icon">
                  <Gift size={16} />
                </span>
                <div>
                  <span>Подарков</span>
                  <strong>{offer.giftsCount}</strong>
                </div>
              </div>
              <div className="detail-metric">
                <span className="detail-metric-icon">
                  <Coins size={16} />
                </span>
                <div>
                  <span>За подарок</span>
                  <strong>{formatMoney(offer.budget)}</strong>
                </div>
              </div>
              <div className="detail-metric">
                <span className="detail-metric-icon">
                  <Sparkles size={16} />
                </span>
                <div>
                  <span>Общий бюджет</span>
                  <strong>{formatMoney(offer.budget * offer.giftsCount)}</strong>
                </div>
              </div>
            </div>

            <div className="detail-slots">
              <div className="offer-progress-head">
                <span className="detail-slots-label">
                  <Users size={15} />
                  {offer.claimedCount} из {offer.giftsCount}{' '}
                  {plural(offer.giftsCount, ['отклика', 'откликов', 'откликов'])}
                </span>
                <span className={remaining > 0 ? 'free-slots' : 'free-slots is-full'}>
                  {offer.status === 'matched'
                    ? 'Все места заняты'
                    : remaining > 0
                      ? `${remaining} ${plural(remaining, ['свободное место', 'свободных места', 'свободных мест'])}`
                      : 'Мест нет'}
                </span>
              </div>
              <div className="slot-dots large">
                {Array.from({ length: offer.giftsCount }).map((_, index) => (
                  <span
                    key={index}
                    className={`slot-dot${index < offer.claimedCount ? ' is-filled' : ''}`}
                  />
                ))}
              </div>
            </div>
          </article>

          {isOwner && offer.claims.length > 0 && (
            <section className="panel responders-panel">
              <div className="section-title-row">
                <h2>Откликнувшиеся</h2>
                <span className="section-count">
                  {offer.claims.length} из {offer.giftsCount}
                </span>
              </div>
              <ul className="responder-list">
                {offer.claims.map((claim) => (
                  <li key={claim.id} className="responder">
                    <Avatar
                      name={claim.profile?.name ?? 'Участник'}
                      id={claim.userId}
                      src={claim.profile?.avatarUrl}
                      size={42}
                    />
                    <div className="responder-body">
                      <div className="responder-head">
                        <strong>{claim.profile?.name ?? 'Участник'}</strong>
                        <span>
                          {claim.profile?.city ? `${claim.profile.city} · ` : ''}
                          {timeAgo(claim.createdAt)}
                        </span>
                      </div>
                      {claim.message && <p className="responder-message">{claim.message}</p>}
                    </div>
                    {offer.status === 'matched' && (
                      <span className="responder-badge">
                        <HeartHandshake size={13} />
                        Пара
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="panel owner-about">
            <div className="section-title-row">
              <h2>О Санте</h2>
              <span className="section-count">{owner?.name ?? 'Участник'}</span>
            </div>

            {owner?.about ? (
              <p className="owner-about-text">{owner.about}</p>
            ) : (
              <p className="owner-about-text is-muted">
                Участник пока не рассказал о себе подробно.
              </p>
            )}

            <div className="about-facts">
              {owner?.occupation && (
                <div className="about-fact">
                  <Briefcase size={16} />
                  <span>Деятельность</span>
                  <strong>{owner.occupation}</strong>
                </div>
              )}
              {owner?.hobbies && (
                <div className="about-fact">
                  <Sparkles size={16} />
                  <span>Увлечения</span>
                  <strong>{owner.hobbies}</strong>
                </div>
              )}
              {owner?.favoriteColors && (
                <div className="about-fact">
                  <Palette size={16} />
                  <span>Любимые цвета</span>
                  <strong>{owner.favoriteColors}</strong>
                </div>
              )}
              {owner?.characterTraits && (
                <div className="about-fact">
                  <Smile size={16} />
                  <span>Характер</span>
                  <strong>{owner.characterTraits}</strong>
                </div>
              )}
              {owner?.city && (
                <div className="about-fact">
                  <MapPin size={16} />
                  <span>Город</span>
                  <strong>{owner.city}</strong>
                </div>
              )}
            </div>
          </section>
        </div>

        <aside className="offer-detail-aside">
          <div className="panel action-panel">
            {offer.status === 'cancelled' ? (
              <div className="action-state">
                <span className="action-icon is-muted">
                  <XCircle size={26} />
                </span>
                <h2>Предложение отменено</h2>
                <p>Санта передумал(а). Но в ленте уже есть другие тёплые идеи.</p>
                <Link to="/feed" className="btn btn-outline btn-block">
                  Смотреть ленту
                </Link>
              </div>
            ) : offer.status === 'matched' ? (
              <div className="action-state">
                <span className="action-icon is-success">
                  <HeartHandshake size={26} />
                </span>
                <h2>{isOwner ? 'Пара состоялась' : 'Магия уже случилась'}</h2>
                <p>
                  {isOwner
                    ? 'Все места заняты. Контакты ваших подарков уже ждут в разделе «Мои пары».'
                    : 'Ваша пара найдена. Откройте магию, чтобы увидеть контакты друг друга.'}
                </p>
                <Link to={`/matches?open=${offer.id}`} className="btn btn-primary btn-block">
                  <Sparkles size={16} />
                  Открыть магию
                </Link>
              </div>
            ) : offer.myClaim ? (
              <div className="action-state">
                <span className="action-icon is-success">
                  <Check size={26} />
                </span>
                <h2>Вы отозвались</h2>
                <p>
                  Осталось дождаться ещё{' '}
                  <strong>
                    {remaining} {plural(remaining, ['отклик', 'отклика', 'откликов'])}
                  </strong>
                  . Когда места заполнятся, здесь появится магия и контакты.
                </p>
                <div className="action-progress">
                  <div className="slot-dots large">
                    {Array.from({ length: offer.giftsCount }).map((_, index) => (
                      <span
                        key={index}
                        className={`slot-dot${index < offer.claimedCount ? ' is-filled' : ''}`}
                      />
                    ))}
                  </div>
                  <span>
                    {offer.claimedCount} / {offer.giftsCount}
                  </span>
                </div>
                <Link to="/matches" className="btn btn-outline btn-block">
                  Мои пары
                  <ArrowRight size={15} />
                </Link>
              </div>
            ) : isOwner ? (
              <div className="action-state">
                <span className="action-icon">
                  <Users size={26} />
                </span>
                <h2>Ждём отклики</h2>
                <p>
                  {offer.claimedCount === 0
                    ? 'Ваше предложение уже в ленте. Скоро здесь появятся те, кто захочет обменяться теплом.'
                    : `Уже ${offer.claimedCount} ${plural(offer.claimedCount, ['отклик', 'отклика', 'откликов'])}. Осталось ещё ${remaining}.`}
                </p>
                <div className="action-progress">
                  <div className="slot-dots large">
                    {Array.from({ length: offer.giftsCount }).map((_, index) => (
                      <span
                        key={index}
                        className={`slot-dot${index < offer.claimedCount ? ' is-filled' : ''}`}
                      />
                    ))}
                  </div>
                  <span>
                    {offer.claimedCount} / {offer.giftsCount}
                  </span>
                </div>
                <button
                  className="btn btn-ghost btn-block danger-text"
                  onClick={() => setConfirmCancel(true)}
                >
                  Отменить предложение
                </button>
              </div>
            ) : canClaim ? (
              <form onSubmit={claim} className="claim-form">
                <span className="summary-kicker">Отозваться</span>
                <h2>Хочу этот подарок</h2>
                <p className="claim-lead">
                  Вы получите один подарок и сделаете ответный на ту же сумму —{' '}
                  {formatMoney(offer.budget)}.
                </p>
                <label className="field" htmlFor="claim-message">
                  <span className="field-label">Сообщение Санте</span>
                  <textarea
                    id="claim-message"
                    rows={3}
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Необязательно: расскажите, чему будете рады"
                    maxLength={400}
                  />
                </label>
                {claimError && <div className="form-error">{claimError}</div>}
                <button type="submit" className="btn btn-primary btn-block" disabled={claimBusy}>
                  {claimBusy ? <Loader2 size={17} className="spin" /> : <Sparkles size={17} />}
                  Отозваться
                </button>
                <p className="claim-fineprint">
                  Контакты откроются, когда наберётся {offer.giftsCount}{' '}
                  {plural(offer.giftsCount, ['отклик', 'отклика', 'откликов'])}.
                </p>
              </form>
            ) : (
              <div className="action-state">
                <span className="action-icon is-muted">
                  <XCircle size={26} />
                </span>
                <h2>Мест нет</h2>
                <p>Все подарки уже нашли своих людей. Но в ленте есть другие предложения.</p>
                <Link to="/feed" className="btn btn-outline btn-block">
                  Смотреть ленту
                </Link>
              </div>
            )}
          </div>

          <div className="panel etiquette-panel">
            <h3>Немного этикета</h3>
            <ul>
              <li>Держите бюджет, который указали в предложении.</li>
              <li>Напишите паре в первые пару дней — так спокойнее всем.</li>
              <li>Контакты — личное. Не передавайте их третьим лицам.</li>
            </ul>
          </div>
        </aside>
      </div>

      <Modal
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        title="Отменить предложение?"
        subtitle="Оно исчезнет из ленты. Если отклики уже есть, участники не смогут завершить обмен."
      >
        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={() => setConfirmCancel(false)}>
            Оставить
          </button>
          <button className="btn btn-danger" onClick={cancel} disabled={cancelBusy}>
            {cancelBusy && <Loader2 size={16} className="spin" />}
            Да, отменить
          </button>
        </div>
      </Modal>
    </div>
  )
}
