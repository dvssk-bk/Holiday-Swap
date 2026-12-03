import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Link2,
  Loader2,
  Lock,
  Phone,
  Send,
  Sparkles,
} from 'lucide-react'
import { toast } from 'sonner'
import Snowfall from '../components/Snowfall'
import Logo from '../components/Logo'
import Avatar from '../components/Avatar'
import FormField from '../components/FormField'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import { humanizeError } from '../lib/utils'
import type { ContactsInput, ProfileInput } from '../lib/types'

const PREFERRED = ['Telegram', 'WhatsApp', 'Телефон', 'ВКонтакте', 'Другое']

export default function Onboarding() {
  const { user, profile, setProfile, signOut } = useAuth()
  const navigate = useNavigate()

  const [step, setStep] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [form, setForm] = useState<ProfileInput>({
    name: profile?.name ?? user?.name ?? '',
    city: profile?.city ?? '',
    about: profile?.about ?? '',
    hobbies: profile?.hobbies ?? '',
    occupation: profile?.occupation ?? '',
    characterTraits: profile?.characterTraits ?? '',
    favoriteColors: profile?.favoriteColors ?? '',
  })
  const [contacts, setContacts] = useState<ContactsInput>({
    telegram: '',
    phone: '',
    link: '',
    preferred: 'Telegram',
  })

  useEffect(() => {
    if (!profile) return
    let active = true
    api
      .getContacts(profile.id)
      .then((saved) => {
        if (!active || !saved) return
        setContacts({
          telegram: saved.telegram ?? '',
          phone: saved.phone ?? '',
          link: saved.link ?? '',
          preferred: saved.preferred ?? 'Telegram',
        })
      })
      .catch(() => undefined)
    return () => {
      active = false
    }
  }, [profile?.id])

  const set = <K extends keyof ProfileInput>(key: K, value: ProfileInput[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  const setContact = <K extends keyof ContactsInput>(key: K, value: ContactsInput[K]) =>
    setContacts((current) => ({ ...current, [key]: value }))

  const nextStep = () => {
    setError(null)
    if (form.name.trim().length < 2) {
      setError('Укажите имя — так другим будет проще к вам обратиться')
      return
    }
    setStep(1)
  }

  const finish = async (event: FormEvent) => {
    event.preventDefault()
    setError(null)

    if (!contacts.telegram.trim() && !contacts.phone.trim() && !contacts.link.trim()) {
      setError('Заполните хотя бы один способ связи — иначе пара не сможет вас найти')
      return
    }

    setBusy(true)
    try {
      const saved = await api.saveProfile(form)
      await api.saveContacts(contacts)
      setProfile(saved)
      toast.success('Профиль готов. Добро пожаловать в новогоднюю ленту!')
      navigate('/feed')
    } catch (err) {
      setError(humanizeError(err))
    } finally {
      setBusy(false)
    }
  }

  const logout = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <div className="onboarding-page">
      <Snowfall density={0.9} />
      <div className="landing-aurora" aria-hidden="true" />

      <header className="onboarding-header container">
        <Logo />
        <button className="btn btn-ghost btn-sm" onClick={logout}>
          Выйти
        </button>
      </header>

      <div className="onboarding-shell container">
        <div className="onboarding-main">
          <div className="onboarding-intro">
            <span className="eyebrow">
              <Sparkles size={14} />
              Знакомство
            </span>
            <h1>Давайте познакомимся</h1>
            <p>
              Этот рассказ увидят участники. Чем больше деталей — тем точнее подарок и теплее
              встреча.
            </p>
          </div>

          <div className="wizard">
            <div className="wizard-steps">
              <div className={`wizard-step${step >= 0 ? ' is-active' : ''}${step > 0 ? ' is-done' : ''}`}>
                <span className="wizard-num">{step > 0 ? <Check size={13} /> : '1'}</span>
                <span>О себе</span>
              </div>
              <div className="wizard-line">
                <span style={{ width: step > 0 ? '100%' : '0%' }} />
              </div>
              <div className={`wizard-step${step >= 1 ? ' is-active' : ''}`}>
                <span className="wizard-num">2</span>
                <span>Контакты</span>
              </div>
            </div>

            {step === 0 ? (
              <div className="wizard-card">
                <div className="form-grid">
                  <FormField label="Имя" required htmlFor="ob-name">
                    <input
                      id="ob-name"
                      value={form.name}
                      onChange={(event) => set('name', event.target.value)}
                      placeholder="Как к вам обращаться"
                      maxLength={60}
                    />
                  </FormField>
                  <FormField label="Город" htmlFor="ob-city">
                    <input
                      id="ob-city"
                      value={form.city}
                      onChange={(event) => set('city', event.target.value)}
                      placeholder="Санкт-Петербург"
                      maxLength={80}
                    />
                  </FormField>
                  <FormField
                    label="Чем занимаетесь"
                    htmlFor="ob-occupation"
                    className="field-full"
                  >
                    <input
                      id="ob-occupation"
                      value={form.occupation}
                      onChange={(event) => set('occupation', event.target.value)}
                      placeholder="Дизайнер, учитель, керамист…"
                      maxLength={120}
                    />
                  </FormField>
                  <FormField
                    label="Хобби и увлечения"
                    htmlFor="ob-hobbies"
                    className="field-full"
                    hint="Книги, музыка, спорт, рукоделие — всё, что любите"
                  >
                    <textarea
                      id="ob-hobbies"
                      rows={2}
                      value={form.hobbies}
                      onChange={(event) => set('hobbies', event.target.value)}
                      placeholder="Керамика, современная проза, лыжи…"
                      maxLength={300}
                    />
                  </FormField>
                  <FormField
                    label="Любимые цвета"
                    htmlFor="ob-colors"
                    hint="Поможет с цветовой гаммой подарка"
                  >
                    <input
                      id="ob-colors"
                      value={form.favoriteColors}
                      onChange={(event) => set('favoriteColors', event.target.value)}
                      placeholder="Тёплый песочный, зелёный, золото"
                      maxLength={200}
                    />
                  </FormField>
                  <FormField label="Характер" htmlFor="ob-character">
                    <input
                      id="ob-character"
                      value={form.characterTraits}
                      onChange={(event) => set('characterTraits', event.target.value)}
                      placeholder="Спокойный, любопытный, люблю сюрпризы"
                      maxLength={200}
                    />
                  </FormField>
                  <FormField
                    label="О себе"
                    htmlFor="ob-about"
                    className="field-full"
                    hint="Несколько тёплых предложений: что для вас важно, о чём мечтаете"
                  >
                    <textarea
                      id="ob-about"
                      rows={4}
                      value={form.about}
                      onChange={(event) => set('about', event.target.value)}
                      placeholder="Расскажите историю о себе…"
                      maxLength={900}
                    />
                  </FormField>
                </div>

                {error && <div className="form-error">{error}</div>}

                <div className="wizard-actions">
                  <span className="wizard-hint">
                    <Lock size={13} /> Контакты увидят только ваша пара
                  </span>
                  <button className="btn btn-primary" onClick={nextStep}>
                    Далее
                    <ArrowRight size={16} />
                  </button>
                </div>
              </div>
            ) : (
              <form className="wizard-card" onSubmit={finish}>
                <div className="privacy-note">
                  <Lock size={17} />
                  <div>
                    <strong>Это приватно</strong>
                    <p>
                      Контакты открываются только участникам состоявшейся пары — после того, как
                      предложение наберёт нужное число откликов.
                    </p>
                  </div>
                </div>

                <div className="form-grid">
                  <FormField
                    label="Telegram"
                    htmlFor="ob-telegram"
                    hint="Только ник, без @"
                  >
                    <div className="input-with-icon">
                      <Send size={16} />
                      <input
                        id="ob-telegram"
                        value={contacts.telegram}
                        onChange={(event) => setContact('telegram', event.target.value)}
                        placeholder="anna_winter"
                        maxLength={80}
                      />
                    </div>
                  </FormField>
                  <FormField label="Телефон" htmlFor="ob-phone">
                    <div className="input-with-icon">
                      <Phone size={16} />
                      <input
                        id="ob-phone"
                        value={contacts.phone}
                        onChange={(event) => setContact('phone', event.target.value)}
                        placeholder="+7 900 000-00-00"
                        maxLength={30}
                        inputMode="tel"
                      />
                    </div>
                  </FormField>
                  <FormField
                    label="Ссылка"
                    htmlFor="ob-link"
                    className="field-full"
                    hint="Профиль в соцсети или удобный мессенджер"
                  >
                    <div className="input-with-icon">
                      <Link2 size={16} />
                      <input
                        id="ob-link"
                        value={contacts.link}
                        onChange={(event) => setContact('link', event.target.value)}
                        placeholder="https://t.me/…"
                        maxLength={200}
                      />
                    </div>
                  </FormField>
                </div>

                <div className="preferred-block">
                  <span className="field-label">Как удобнее связаться</span>
                  <div className="chip-row">
                    {PREFERRED.map((option) => (
                      <button
                        type="button"
                        key={option}
                        className={`chip${contacts.preferred === option ? ' is-active' : ''}`}
                        onClick={() => setContact('preferred', option)}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                {error && <div className="form-error">{error}</div>}

                <div className="wizard-actions">
                  <button type="button" className="btn btn-ghost" onClick={() => setStep(0)}>
                    <ArrowLeft size={16} />
                    Назад
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={busy}>
                    {busy ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />}
                    Завершить и в ленту
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        <aside className="onboarding-preview">
          <span className="preview-label">Так вас увидят другие</span>
          <div className="preview-card">
            <div className="preview-head">
              <Avatar name={form.name || 'Гость'} id={user?.id} size={58} />
              <div>
                <strong>{form.name || 'Ваше имя'}</strong>
                <span>{form.city || 'Город не указан'}</span>
              </div>
            </div>
            {form.occupation && <p className="preview-occupation">{form.occupation}</p>}
            {form.about ? (
              <p className="preview-about">{form.about}</p>
            ) : (
              <p className="preview-about is-muted">
                Здесь появится ваш рассказ о себе. Несколько тёплых предложений — и другим будет
                проще выбрать подарок.
              </p>
            )}
            <div className="preview-tags">
              {form.hobbies && <span className="tag">{form.hobbies.split(',')[0]}</span>}
              {form.favoriteColors && <span className="tag">{form.favoriteColors.split(',')[0]}</span>}
              {form.characterTraits && <span className="tag">{form.characterTraits.split(',')[0]}</span>}
            </div>
            <div className="preview-footer">
              <span className="preview-dot" />
              Профиль участника
            </div>
          </div>
          <p className="preview-note">
            <Sparkles size={14} />
            Подарки, которые попадают в сердце, начинаются с внимания к деталям.
          </p>
        </aside>
      </div>
    </div>
  )
}
