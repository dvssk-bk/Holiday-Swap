import { Link } from 'react-router-dom'
import { ArrowUpRight, Coins, Gift } from 'lucide-react'
import type { Offer } from '../lib/types'
import { formatMoney, plural, timeAgo } from '../lib/utils'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'

function statusInfo(offer: Offer, isMine: boolean) {
  if (offer.status === 'matched') return { label: 'Пара найдена', tone: 'matched' }
  if (isMine) return { label: 'Ваше предложение', tone: 'mine' }
  if (offer.myClaim) return { label: 'Вы откликнулись', tone: 'claimed' }
  return { label: 'Открыто', tone: 'open' }
}

export default function OfferCard({ offer }: { offer: Offer }) {
  const { user } = useAuth()
  const isMine = offer.ownerId === user?.id
  const status = statusInfo(offer, isMine)
  const free = Math.max(0, offer.giftsCount - offer.claimedCount)

  return (
    <Link to={`/offers/${offer.id}`} className="offer-card">
      <div className="offer-card-top">
        <div className="offer-owner">
          <Avatar
            name={offer.owner?.name ?? 'Участник'}
            id={offer.ownerId}
            src={offer.owner?.avatarUrl}
            size={40}
          />
          <div className="offer-owner-text">
            <span className="offer-owner-name">{offer.owner?.name ?? 'Участник'}</span>
            <span className="offer-owner-meta">
              {offer.owner?.city ? `${offer.owner.city} · ` : ''}
              {timeAgo(offer.createdAt)}
            </span>
          </div>
        </div>
        <span className={`status-pill status-${status.tone}`}>{status.label}</span>
      </div>

      <h3 className="offer-title">{offer.title}</h3>
      {offer.description && <p className="offer-description">{offer.description}</p>}

      <div className="offer-tags">
        <span className="tag">
          <Gift size={14} />
          {offer.giftsCount} {plural(offer.giftsCount, ['подарок', 'подарка', 'подарков'])}
        </span>
        <span className="tag">
          <Coins size={14} />
          {formatMoney(offer.budget)} за подарок
        </span>
      </div>

      <div className="offer-progress">
        <div className="offer-progress-head">
          <span>
            {offer.claimedCount} из {offer.giftsCount}{' '}
            {plural(offer.giftsCount, ['отклика', 'откликов', 'откликов'])}
          </span>
          <span className={free > 0 ? 'free-slots' : 'free-slots is-full'}>
            {free > 0
              ? `${free} ${plural(free, ['свободное место', 'свободных места', 'свободных мест'])}`
              : 'Мест нет'}
          </span>
        </div>
        <div className="slot-dots" aria-hidden="true">
          {Array.from({ length: offer.giftsCount }).map((_, index) => (
            <span
              key={index}
              className={`slot-dot${index < offer.claimedCount ? ' is-filled' : ''}`}
            />
          ))}
        </div>
      </div>

      <div className="offer-card-footer">
        <span className="offer-total">
          Общий бюджет <strong>{formatMoney(offer.budget * offer.giftsCount)}</strong>
        </span>
        <span className="offer-more">
          Подробнее
          <ArrowUpRight size={15} />
        </span>
      </div>
    </Link>
  )
}
