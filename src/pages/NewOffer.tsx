import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import {
  ArrowLeft,
  ArrowRight,
  Coins,
  Gift,
  Info,
  Loader2,
  Minus,
  Plus,
  Sparkles,
} from 'lucide-react'
import { toast } from 'sonner'
import PageHeader from '../components/PageHeader'
import FormField from '../components/FormField'
import Avatar from '../components/Avatar'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { formatMoney, humanizeError, plural } from '../lib/utils'

const QUICK_BUDGETS = [500, 1000, 1500, 2000]

export default function NewOffer() {
  const { profile } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [giftsCount, setGiftsCount] = useState(1)
  const [budget, setBudget] = useState(1000)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const total = giftsCount * budget

  const changeCount = (delta: number) => {
    setGiftsCount((value) => Math.min(10, Math.max(1, value + delta)))
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    if (title.trim().length < 5) {
      setError('Придумайте название — хотя бы 5 символов')
      return
    }
    if (!Number.isFinite(budget) || budget < 100) {
      setError('Бюджет одного подарка — не меньше 100 ₽')
      return
    }
    if (giftsCount < 1 || giftsCount > 10) {
      setError('Количество подарков — от 1 до 10')
      return
    }

    setBusy(true)
    try {
      const offer = await api.createOffer({
        title,
        description,
        giftsCount,
        budget: Math.round(budget),
      })
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['offers'] }),
        queryClient.invalidateQueries({ queryKey: ['stats'] }),
      ])
      toast.success('Предложение опубликовано. Будем ждать отклики!')
      navigate(`/offers/${offer.id}`)
    } catch (err) {
      setError(humanizeError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="container page">
      <Link to="/feed" className="back-link">
        <ArrowLeft size={15} />
        К ленте
      </Link>

      <PageHeader
        eyebrow="Новое предложение"
        title="Что вы готовы подарить?"
        description="Опишите идею и укажите количество подарков. Ровно столько участников смогут отозваться — и каждому достанется один подарок."
      />

      <form className="offer-form-layout" onSubmit={submit}>
        <div className="panel form-panel">
          <div className="panel-section">
            <FormField
              label="Название предложения"
              required
              htmlFor="offer-title"
              hint="Коротко и по-новогоднему — так его заметят"
              aside={<span className="counter">{title.length}/80</span>}
            >
              <input
                id="offer-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="Например: три тёплых подарка по 1 000 ₽"
                maxLength={80}
              />
            </FormField>

            <FormField
              label="Описание"
              htmlFor="offer-description"
              hint="Что вы любите дарить, как выбираете подарки, что важно знать вашей паре"
              aside={<span className="counter">{description.length}/800</span>}
            >
              <textarea
                id="offer-description"
                rows={6}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Готов(а) собрать подарки с душой: книги, керамика, что-то для уюта… Расскажите, как вы выбираете подарки и чего ждёте от обмена."
                maxLength={800}
              />
            </FormField>
          </div>

          <div className="panel-divider" />

          <div className="form-grid two">
            <div className="field">
              <span className="field-label">Сколько подарков</span>
              <div className="stepper">
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => changeCount(-1)}
                  disabled={giftsCount <= 1}
                  aria-label="Уменьшить количество"
                >
                  <Minus size={16} />
                </button>
                <span className="stepper-value">
                  <strong>{giftsCount}</strong>
                  <span>{plural(giftsCount, ['подарок', 'подарка', 'подарков'])}</span>
                </span>
                <button
                  type="button"
                  className="stepper-btn"
                  onClick={() => changeCount(1)}
                  disabled={giftsCount >= 10}
                  aria-label="Увеличить количество"
                >
                  <Plus size={16} />
                </button>
              </div>
              <div className="slot-dots large" aria-hidden="true">
                {Array.from({ length: giftsCount }).map((_, index) => (
                  <span key={index} className="slot-dot is-filled" />
                ))}
              </div>
              <span className="field-hint">
                Столько же участников смогут отозваться на предложение
              </span>
            </div>

            <div className="field">
              <FormField
                label="Бюджет одного подарка"
                required
                htmlFor="offer-budget"
                hint="Стоимость одного подарка в рублях"
              >
                <div className="input-with-suffix">
                  <input
                    id="offer-budget"
                    type="number"
                    min={100}
                    step={100}
                    value={budget}
                    onChange={(event) => setBudget(Number(event.target.value))}
                    inputMode="numeric"
                  />
                  <span>₽</span>
                </div>
              </FormField>
              <div className="chip-row budget-chips">
                {QUICK_BUDGETS.map((value) => (
                  <button
                    type="button"
                    key={value}
                    className={`chip${budget === value ? ' is-active' : ''}`}
                    onClick={() => setBudget(value)}
                  >
                    {formatMoney(value)}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="info-callout">
            <Info size={17} />
            <p>
              На одно предложение отзывается ровно столько участников, сколько подарков вы
              указали. Каждый откликнувшийся получает один подарок и делает ответный на ту же
              сумму — обмен остаётся честным.
            </p>
          </div>

          {error && <div className="form-error">{error}</div>}
        </div>

        <aside className="panel summary-panel">
          <span className="summary-kicker">Предпросмотр</span>

          <div className="summary-offer">
            <div className="mini-owner">
              <Avatar
                name={profile?.name ?? 'Вы'}
                id={profile?.id}
                src={profile?.avatarUrl}
                size={38}
              />
              <div>
                <strong>{profile?.name ?? 'Вы'}</strong>
                <span>{profile?.city || 'Ваш город'}</span>
              </div>
            </div>
            <h3>{title || 'Название вашего предложения'}</h3>
            <p>{description || 'Здесь появится описание — несколько тёплых предложений о том, что вы готовы подарить.'}</p>
            <div className="offer-tags">
              <span className="tag">
                <Gift size={13} />
                {giftsCount} {plural(giftsCount, ['подарок', 'подарка', 'подарков'])}
              </span>
              <span className="tag">
                <Coins size={13} />
                {formatMoney(budget)} за подарок
              </span>
            </div>
          </div>

          <div className="summary-rows">
            <div className="summary-row">
              <span>Подарков</span>
              <strong>{giftsCount}</strong>
            </div>
            <div className="summary-row">
              <span>За подарок</span>
              <strong>{formatMoney(budget || 0)}</strong>
            </div>
            <div className="summary-row summary-total">
              <span>Общий бюджет</span>
              <strong>{formatMoney(total || 0)}</strong>
            </div>
          </div>

          <p className="summary-note">
            <Sparkles size={14} />
            {giftsCount === 1
              ? 'Одному участнику откроется магия и ваши контакты.'
              : `Магия откроется всем ${giftsCount} участникам, когда наберётся ${giftsCount} ${plural(giftsCount, ['отклик', 'отклика', 'откликов'])}.`}
          </p>

          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? <Loader2 size={17} className="spin" /> : <Sparkles size={17} />}
            Опубликовать
            {!busy && <ArrowRight size={16} />}
          </button>
          <p className="summary-fineprint">
            Предложение можно отменить, пока оно открыто и не набрало все отклики.
          </p>
        </aside>
      </form>
    </div>
  )
}
