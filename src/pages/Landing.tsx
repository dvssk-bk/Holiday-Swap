import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Check,
  Gift,
  Heart,
  HeartHandshake,
  Loader2,
  Play,
  ShieldCheck,
  Snowflake,
  Sparkles,
  UserRound,
} from 'lucide-react'
import { toast } from 'sonner'
import Snowfall from '../components/Snowfall'
import Logo from '../components/Logo'
import { demoCredentials } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { humanizeError } from '../lib/utils'

export default function Landing() {
  const { signIn, isDemo } = useAuth()
  const navigate = useNavigate()
  const [demoBusy, setDemoBusy] = useState(false)

  const startDemo = async () => {
    setDemoBusy(true)
    try {
      await signIn(demoCredentials.email, demoCredentials.password)
      toast.success('Добро пожаловать в демо! Загляните в ленту предложений.')
      navigate('/feed')
    } catch (error) {
      toast.error(humanizeError(error))
    } finally {
      setDemoBusy(false)
    }
  }

  return (
    <div className="landing">
      <Snowfall density={1.25} />
      <div className="landing-aurora" aria-hidden="true" />
      <div className="landing-grain" aria-hidden="true" />

      <header className="landing-header container">
        <Logo />
        <div className="landing-header-actions">
          {isDemo && <span className="landing-demo-tag">демо-версия</span>}
          <Link to="/auth" className="btn btn-ghost btn-sm">
            Войти
          </Link>
          <Link to="/auth" className="btn btn-primary btn-sm">
            Создать аккаунт
          </Link>
        </div>
      </header>

      <main>
        <section className="hero container">
          <div className="hero-copy">
            <span className="eyebrow">
              <Sparkles size={14} />
              Новогодний обмен подарками
            </span>
            <h1>
              Подарите не вещь,
              <br />а <em>внимание</em>.
            </h1>
            <p className="hero-lead">
              Расскажите о себе, предложите подарки и найдите тех, с кем хочется обменяться
              теплом. Когда места в предложении заполнятся — откроется магия и контакты для
              связи.
            </p>
            <div className="hero-actions">
              <Link to="/auth" className="btn btn-primary btn-lg">
                Присоединиться
                <ArrowRight size={18} />
              </Link>
              {isDemo && (
                <button className="btn btn-outline btn-lg" onClick={startDemo} disabled={demoBusy}>
                  {demoBusy ? <Loader2 size={17} className="spin" /> : <Play size={16} />}
                  Посмотреть демо
                </button>
              )}
            </div>
            <div className="hero-facts">
              <span>
                <Check size={14} /> Без случайных людей
              </span>
              <span>
                <Check size={14} /> Контакты только после пары
              </span>
              <span>
                <Check size={14} /> Бесплатно
              </span>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-orb">
              <span className="hero-orb-ring hero-orb-ring-1" />
              <span className="hero-orb-ring hero-orb-ring-2" />
              <Gift size={54} strokeWidth={1.2} />
            </div>

            <div className="hero-card hero-card-offer">
              <div className="mini-owner">
                <span className="mini-avatar">С</span>
                <div>
                  <strong>София</strong>
                  <span>Казань · сегодня</span>
                </div>
                <span className="mini-status">открыто</span>
              </div>
              <h3>Один подарок с сюрпризом</h3>
              <p>Керамика, чай или что-то тёплое и тактильное…</p>
              <div className="mini-row">
                <span className="mini-pill">
                  <Gift size={12} /> 1 подарок
                </span>
                <span className="mini-pill">1 500 ₽</span>
              </div>
              <div className="mini-slots">
                <span className="is-done" />
                <span />
              </div>
            </div>

            <div className="hero-card hero-card-match">
              <span className="mini-kicker">Пара найдена</span>
              <div className="mini-match">
                <span className="mini-avatar big">А</span>
                <span className="mini-heart">
                  <Heart size={13} fill="currentColor" />
                </span>
                <span className="mini-avatar big alt">М</span>
              </div>
              <strong>Анна × Михаил</strong>
              <span className="mini-contact">Telegram открыт</span>
            </div>

            <span className="hero-spark s1">✦</span>
            <span className="hero-spark s2">✦</span>
            <span className="hero-spark s3">✧</span>
          </div>
        </section>

        <section className="section container" id="how">
          <div className="section-head">
            <span className="eyebrow">Как это работает</span>
            <h2>Три шага до новогодней магии</h2>
            <p>Никаких сложных правил — только внимание и желание подарить тепло.</p>
          </div>

          <div className="steps">
            <article className="step-card">
              <span className="step-number">01</span>
              <span className="step-icon">
                <UserRound size={22} />
              </span>
              <h3>Расскажите о себе</h3>
              <p>
                Цветовая гамма, хобби, деятельность и характер — всё, что поможет подобрать
                подарок, который попадёт в сердце.
              </p>
            </article>
            <article className="step-card">
              <span className="step-number">02</span>
              <span className="step-icon">
                <Gift size={22} />
              </span>
              <h3>Выложите предложение</h3>
              <p>
                Например: «Готов(а) сделать три подарка по 1 000 ₽». Укажите количество — ровно
                столько участников смогут отозваться.
              </p>
            </article>
            <article className="step-card">
              <span className="step-number">03</span>
              <span className="step-icon">
                <HeartHandshake size={22} />
              </span>
              <h3>Дождитесь магии</h3>
              <p>
                Когда все места заполнятся, на экране оживёт новогодняя магия, а вы получите
                контакты своей пары для связи.
              </p>
            </article>
          </div>
        </section>

        <section className="section container">
          <div className="values">
            <div className="values-copy">
              <span className="eyebrow">Почему это приятно</span>
              <h2>Просто, честно и по-новогоднему</h2>
              <p>
                Мы убрали всё лишнее и оставили главное: возможность подарить что-то тёплое
                человеку, которому это действительно откликнется.
              </p>
              <Link to="/auth" className="btn btn-outline">
                Начать обмен
                <ArrowRight size={16} />
              </Link>
            </div>
            <div className="value-grid">
              <article className="value-card">
                <ShieldCheck size={20} />
                <h3>Честный обмен</h3>
                <p>Число откликов всегда равно числу подарков в предложении.</p>
              </article>
              <article className="value-card">
                <Sparkles size={20} />
                <h3>Магия на экране</h3>
                <p>Момент, когда пара найдена, превращается в маленький праздник.</p>
              </article>
              <article className="value-card">
                <Snowflake size={20} />
                <h3>Приватность</h3>
                <p>Контакты видят только участники состоявшейся пары.</p>
              </article>
              <article className="value-card">
                <Heart size={20} />
                <h3>Без спешки</h3>
                <p>Вы сами выбираете, на какое предложение отозваться и сколько дарить.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="cta-band container">
          <div className="cta-inner">
            <span className="cta-ornament" aria-hidden="true">
              ✦
            </span>
            <h2>Готовы обменяться теплом?</h2>
            <p>Создайте профиль за пару минут — и зажгите свои огни.</p>
            <Link to="/auth" className="btn btn-primary btn-lg">
              Создать аккаунт
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </main>

      <footer className="landing-footer container">
        <Logo compact />
        <span>Тайный Санта · сделано с теплом к Новому году</span>
        <span className="footer-mark">✦</span>
      </footer>
    </div>
  )
}
