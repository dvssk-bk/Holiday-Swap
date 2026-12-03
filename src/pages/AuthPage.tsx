import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  Play,
  Sparkles,
} from 'lucide-react'
import { toast } from 'sonner'
import Snowfall from '../components/Snowfall'
import Logo from '../components/Logo'
import FormField from '../components/FormField'
import { useAuth } from '../context/AuthContext'
import { demoCredentials } from '../lib/api'
import { humanizeError } from '../lib/utils'

type Mode = 'login' | 'register'

export default function AuthPage() {
  const { signIn, signUp, isDemo } = useAuth()
  const navigate = useNavigate()

  const [mode, setMode] = useState<Mode>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const switchMode = (next: Mode) => {
    setMode(next)
    setError(null)
    setNotice(null)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)
    setNotice(null)

    const cleanEmail = email.trim().toLowerCase()
    if (mode === 'register' && name.trim().length < 2) {
      setError('Пожалуйста, укажите, как вас зовут')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Проверьте формат email')
      return
    }
    if (password.length < 8) {
      setError('Пароль должен быть не короче 8 символов')
      return
    }

    setBusy(true)
    try {
      if (mode === 'register') {
        const result = await signUp(cleanEmail, password, name.trim())
        if (result.needsConfirmation) {
          setNotice(
            'Аккаунт создан. Мы отправили письмо со ссылкой для подтверждения — проверьте почту и войдите.',
          )
          setMode('login')
        } else {
          toast.success('Аккаунт создан! Осталось рассказать о себе.')
          navigate('/onboarding')
        }
      } else {
        await signIn(cleanEmail, password)
        toast.success('С возвращением!')
        navigate('/feed')
      }
    } catch (err) {
      setError(humanizeError(err))
    } finally {
      setBusy(false)
    }
  }

  const loginDemo = async () => {
    setBusy(true)
    setError(null)
    try {
      await signIn(demoCredentials.email, demoCredentials.password)
      toast.success('Добро пожаловать в демо!')
      navigate('/feed')
    } catch (err) {
      setError(humanizeError(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <Snowfall density={0.85} />
      <div className="landing-aurora" aria-hidden="true" />

      <header className="auth-header container">
        <Link to="/" className="logo-link">
          <Logo />
        </Link>
        <Link to="/" className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} />
          На главную
        </Link>
      </header>

      <div className="auth-shell container">
        <aside className="auth-aside">
          <span className="eyebrow">
            <Sparkles size={14} />
            Тайный Санта
          </span>
          <h1>
            Настоящая магия начинается
            <br />с маленького рассказа о себе.
          </h1>
          <p className="auth-aside-lead">
            Заполните профиль, выложите предложение и дождитесь, пока звёзды сведут вас с
            человеком, которому захочется подарить тепло.
          </p>

          <ul className="auth-points">
            <li>
              <Check size={15} />
              Предпочтения и характер помогают выбрать подарок
            </li>
            <li>
              <Check size={15} />
              Количество откликов равно количеству подарков
            </li>
            <li>
              <Check size={15} />
              Контакты открываются только вашей паре
            </li>
          </ul>

          <div className="auth-quote-card">
            <span className="auth-quote-mark">“</span>
            <p>
              Подарок — это не вещь. Это способ сказать: я тебя заметил(а) и подумал(а) о тебе.
            </p>
            <span className="auth-quote-author">— зимняя философия сервиса</span>
          </div>
        </aside>

        <section className="auth-card">
          <div className="auth-card-head">
            <h2>{mode === 'login' ? 'С возвращением' : 'Создать аккаунт'}</h2>
            <p>
              {mode === 'login'
                ? 'Войдите, чтобы увидеть новые предложения и свои пары.'
                : 'Пара минут — и вы в новогодней ленте.'}
            </p>
          </div>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-tab${mode === 'login' ? ' is-active' : ''}`}
              onClick={() => switchMode('login')}
            >
              Вход
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-tab${mode === 'register' ? ' is-active' : ''}`}
              onClick={() => switchMode('register')}
            >
              Регистрация
            </button>
          </div>

          <form onSubmit={submit} className="auth-form" noValidate>
            {mode === 'register' && (
              <FormField label="Как вас зовут" required htmlFor="auth-name">
                <input
                  id="auth-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Например, Анна"
                  autoComplete="name"
                  maxLength={60}
                />
              </FormField>
            )}

            <FormField label="Email" required htmlFor="auth-email">
              <div className="input-with-icon">
                <Mail size={16} />
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  inputMode="email"
                />
              </div>
            </FormField>

            <FormField
              label="Пароль"
              required
              htmlFor="auth-password"
              hint={mode === 'register' ? 'Минимум 8 символов' : undefined}
            >
              <div className="input-with-icon">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="••••••••"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  className="input-icon-button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </FormField>

            {error && <div className="form-error">{error}</div>}
            {notice && <div className="form-notice">{notice}</div>}

            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              {busy && <Loader2 size={17} className="spin" />}
              {mode === 'login' ? 'Войти' : 'Создать аккаунт'}
              {!busy && <ArrowRight size={17} />}
            </button>
          </form>

          {isDemo && (
            <div className="auth-demo">
              <div className="auth-demo-text">
                <strong>Хотите посмотреть без регистрации?</strong>
                <span>Демо-аккаунт с готовыми предложениями и участниками.</span>
              </div>
              <button className="btn btn-outline btn-sm btn-block" onClick={loginDemo} disabled={busy}>
                <Play size={14} />
                Войти в демо
              </button>
            </div>
          )}

          <p className="auth-fineprint">
            Продолжая, вы соглашаетесь бережно относиться к чужим контактам. Они открываются
            только после того, как пара состоялась.
          </p>
        </section>
      </div>
    </div>
  )
}
