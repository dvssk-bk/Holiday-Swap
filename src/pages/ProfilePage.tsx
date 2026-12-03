import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  ArrowUpRight,
  Camera,
  Check,
  Gift,
  Link2,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Save,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext'
import type { ContactsInput, ProfileInput } from '../lib/types'
import PageHeader from '../components/PageHeader'
import Avatar from '../components/Avatar'
import FormField from '../components/FormField'
import { prepareAvatar } from '../lib/image'
import { formatDate, formatMoney, humanizeError, plural } from '../lib/utils'

const PREFERRED = ['Telegram', 'WhatsApp', 'Телефон', 'ВКонтакте', 'Другое']

export default function ProfilePage() {
  const { user, profile, setProfile, signOut, isDemo } = useAuth()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [form, setForm] = useState<ProfileInput>({
    name: profile?.name ?? '',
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
  const [profileBusy, setProfileBusy] = useState(false)
  const [contactsBusy, setContactsBusy] = useState(false)
  const [avatarBusy, setAvatarBusy] = useState(false)
  const [profileError, setProfileError] = useState<string | null>(null)
  const [contactsError, setContactsError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const matchesQuery = useQuery({ queryKey: ['matches'], queryFn: api.listMatches })
  const offersQuery = useQuery({ queryKey: ['offers'], queryFn: api.listOffers })
  const contactsQuery = useQuery({
    queryKey: ['contacts', profile?.id],
    queryFn: () => api.getContacts(profile!.id),
    enabled: Boolean(profile?.id),
  })

  useEffect(() => {
    const saved = contactsQuery.data
    if (!saved) return
    setContacts({
      telegram: saved.telegram ?? '',
      phone: saved.phone ?? '',
      link: saved.link ?? '',
      preferred: saved.preferred ?? 'Telegram',
    })
  }, [contactsQuery.data])

  if (!profile || !user) return null

  const myOffers = (offersQuery.data ?? []).filter((offer) => offer.ownerId === user.id)
  const matchesCount = matchesQuery.data?.length ?? 0

  const update = <K extends keyof ProfileInput>(key: K, value: ProfileInput[K]) =>
    setForm((current) => ({ ...current, [key]: value }))

  const updateContact = <K extends keyof ContactsInput>(key: K, value: ContactsInput[K]) =>
    setContacts((current) => ({ ...current, [key]: value }))

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault()
    setProfileError(null)
    if (form.name.trim().length < 2) {
      setProfileError('Имя должно быть не короче 2 символов')
      return
    }
    setProfileBusy(true)
    try {
      const saved = await api.saveProfile(form)
      setProfile(saved)
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['offers'] }),
        queryClient.invalidateQueries({ queryKey: ['matches'] }),
      ])
      toast.success('Профиль обновлён')
    } catch (error) {
      setProfileError(humanizeError(error))
    } finally {
      setProfileBusy(false)
    }
  }

  const saveContacts = async (event: FormEvent) => {
    event.preventDefault()
    setContactsError(null)
    if (!contacts.telegram.trim() && !contacts.phone.trim() && !contacts.link.trim()) {
      setContactsError('Добавьте хотя бы один способ связи')
      return
    }
    setContactsBusy(true)
    try {
      const saved = await api.saveContacts(contacts)
      queryClient.setQueryData(['contacts', profile.id], saved)
      toast.success('Контакты обновлены')
    } catch (error) {
      setContactsError(humanizeError(error))
    } finally {
      setContactsBusy(false)
    }
  }

  const refreshAvatarViews = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ['offers'] }),
      queryClient.invalidateQueries({ queryKey: ['offer'] }),
      queryClient.invalidateQueries({ queryKey: ['matches'] }),
    ])

  const onAvatarChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget
    const file = input.files?.[0]
    input.value = ''
    if (!file) return

    if (file.size > 15 * 1024 * 1024) {
      toast.error('Фото слишком большое — выберите файл до 15 МБ')
      return
    }

    setAvatarBusy(true)
    try {
      const prepared = await prepareAvatar(file)
      const saved = await api.uploadAvatar(prepared)
      setProfile(saved)
      await refreshAvatarViews()
      toast.success('Фото профиля обновлено')
    } catch (error) {
      if (error instanceof Error && error.message === 'avatar_not_image') {
        toast.error('Выберите изображение')
      } else if (error instanceof Error && error.message === 'avatar_process_failed') {
        toast.error('Не удалось обработать фото. Попробуйте JPG или PNG.')
      } else {
        toast.error(humanizeError(error))
      }
    } finally {
      setAvatarBusy(false)
    }
  }

  const removeAvatar = async () => {
    setAvatarBusy(true)
    try {
      const saved = await api.removeAvatar()
      setProfile(saved)
      await refreshAvatarViews()
      toast.success('Фото профиля удалено')
    } catch (error) {
      toast.error(humanizeError(error))
    } finally {
      setAvatarBusy(false)
    }
  }

  const logout = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <div className="container page">
      <PageHeader
        eyebrow="Личный кабинет"
        title="Мой профиль"
        description="Рассказ о себе помогает подобрать подарок, а контакты открываются только вашей паре."
        actions={
          <Link to="/offers/new" className="btn btn-primary">
            <Gift size={16} />
            Создать предложение
          </Link>
        }
      />

      <section className="profile-hero panel">
        <div className="profile-avatar-wrap">
          <button
            type="button"
            className="profile-avatar-button"
            onClick={() => fileInputRef.current?.click()}
            disabled={avatarBusy}
            title="Изменить фото"
            aria-label="Изменить фото профиля"
          >
            <Avatar
              name={profile.name}
              id={profile.id}
              src={profile.avatarUrl}
              size={78}
            />
            <span className="avatar-edit-badge" aria-hidden="true">
              {avatarBusy ? <Loader2 size={13} className="spin" /> : <Camera size={13} />}
            </span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="avatar-file-input"
            onChange={onAvatarChange}
          />
          {profile.avatarUrl ? (
            <button
              type="button"
              className="avatar-remove"
              onClick={removeAvatar}
              disabled={avatarBusy}
            >
              <Trash2 size={11} />
              Удалить фото
            </button>
          ) : (
            <span className="avatar-hint">Нажмите на фото</span>
          )}
        </div>
        <div className="profile-hero-id">
          <h2>{profile.name}</h2>
          <div className="profile-hero-meta">
            <span>
              <MapPin size={14} />
              {profile.city || 'Город не указан'}
            </span>
            <span>
              <Mail size={14} />
              {user.email}
            </span>
          </div>
        </div>
        <div className="profile-hero-stats">
          <div>
            <strong>{matchesCount}</strong>
            <span>{plural(matchesCount, ['пара', 'пары', 'пар'])}</span>
          </div>
          <div>
            <strong>{myOffers.length}</strong>
            <span>{plural(myOffers.length, ['предложение', 'предложения', 'предложений'])}</span>
          </div>
        </div>
      </section>

      <div className="profile-layout">
        <section className="panel form-panel">
          <div className="section-title-row">
            <h2>О вас</h2>
            <span className="section-count">виден участникам</span>
          </div>

          <form onSubmit={saveProfile} className="stack-form">
            <div className="form-grid">
              <FormField label="Имя" required htmlFor="pf-name">
                <input
                  id="pf-name"
                  value={form.name}
                  onChange={(event) => update('name', event.target.value)}
                  maxLength={60}
                />
              </FormField>
              <FormField label="Город" htmlFor="pf-city">
                <input
                  id="pf-city"
                  value={form.city}
                  onChange={(event) => update('city', event.target.value)}
                  maxLength={80}
                />
              </FormField>
              <FormField label="Деятельность" htmlFor="pf-occupation" className="field-full">
                <input
                  id="pf-occupation"
                  value={form.occupation}
                  onChange={(event) => update('occupation', event.target.value)}
                  maxLength={120}
                />
              </FormField>
              <FormField label="Хобби" htmlFor="pf-hobbies" className="field-full">
                <textarea
                  id="pf-hobbies"
                  rows={2}
                  value={form.hobbies}
                  onChange={(event) => update('hobbies', event.target.value)}
                  maxLength={300}
                />
              </FormField>
              <FormField label="Любимые цвета" htmlFor="pf-colors">
                <input
                  id="pf-colors"
                  value={form.favoriteColors}
                  onChange={(event) => update('favoriteColors', event.target.value)}
                  maxLength={200}
                />
              </FormField>
              <FormField label="Характер" htmlFor="pf-character">
                <input
                  id="pf-character"
                  value={form.characterTraits}
                  onChange={(event) => update('characterTraits', event.target.value)}
                  maxLength={200}
                />
              </FormField>
              <FormField label="О себе" htmlFor="pf-about" className="field-full">
                <textarea
                  id="pf-about"
                  rows={5}
                  value={form.about}
                  onChange={(event) => update('about', event.target.value)}
                  maxLength={900}
                />
              </FormField>
            </div>

            {profileError && <div className="form-error">{profileError}</div>}

            <div className="form-actions">
              <span className="joined">
                В Санте с {formatDate(profile.createdAt)}
              </span>
              <button type="submit" className="btn btn-primary" disabled={profileBusy}>
                {profileBusy ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
                Сохранить
              </button>
            </div>
          </form>
        </section>

        <div className="profile-side">
          <section className="panel form-panel">
            <div className="section-title-row">
              <h2>Контакты</h2>
              <span className="section-count">
                <ShieldCheck size={13} /> только паре
              </span>
            </div>

            <form onSubmit={saveContacts} className="stack-form">
              <FormField label="Telegram" htmlFor="pf-telegram" hint="Без @">
                <div className="input-with-icon">
                  <Send size={15} />
                  <input
                    id="pf-telegram"
                    value={contacts.telegram}
                    onChange={(event) => updateContact('telegram', event.target.value)}
                    placeholder="nickname"
                    maxLength={80}
                  />
                </div>
              </FormField>
              <FormField label="Телефон" htmlFor="pf-phone">
                <div className="input-with-icon">
                  <Phone size={15} />
                  <input
                    id="pf-phone"
                    value={contacts.phone}
                    onChange={(event) => updateContact('phone', event.target.value)}
                    placeholder="+7 …"
                    maxLength={30}
                    inputMode="tel"
                  />
                </div>
              </FormField>
              <FormField label="Ссылка" htmlFor="pf-link">
                <div className="input-with-icon">
                  <Link2 size={15} />
                  <input
                    id="pf-link"
                    value={contacts.link}
                    onChange={(event) => updateContact('link', event.target.value)}
                    placeholder="https://…"
                    maxLength={200}
                  />
                </div>
              </FormField>

              <div className="preferred-block">
                <span className="field-label">Удобный способ связи</span>
                <div className="chip-row">
                  {PREFERRED.map((option) => (
                    <button
                      type="button"
                      key={option}
                      className={`chip${contacts.preferred === option ? ' is-active' : ''}`}
                      onClick={() => updateContact('preferred', option)}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              {contactsError && <div className="form-error">{contactsError}</div>}

              <button type="submit" className="btn btn-outline btn-block" disabled={contactsBusy}>
                {contactsBusy ? <Loader2 size={16} className="spin" /> : <Check size={16} />}
                Сохранить контакты
              </button>
            </form>
          </section>

          <section className="panel account-panel">
            <h2>Аккаунт</h2>
            <div className="account-row">
              <span>Email</span>
              <strong>{user.email}</strong>
            </div>
            <div className="account-row">
              <span>Режим</span>
              <strong>{isDemo ? 'Демо (localStorage)' : 'Supabase'}</strong>
            </div>
            <button className="btn btn-ghost btn-block danger-text" onClick={logout}>
              <LogOut size={16} />
              Выйти из аккаунта
            </button>
          </section>

          <section className="panel my-offers-panel">
            <div className="section-title-row">
              <h2>Мои предложения</h2>
              <Link to="/offers/new" className="section-link">
                <Sparkles size={13} /> Новое
              </Link>
            </div>
            {myOffers.length === 0 ? (
              <p className="muted-text">Вы пока не выкладывали предложений.</p>
            ) : (
              <ul className="mini-offer-list">
                {myOffers.slice(0, 5).map((offer) => (
                  <li key={offer.id}>
                    <Link to={`/offers/${offer.id}`} className="mini-offer">
                      <span className="mini-offer-icon">
                        <Gift size={15} />
                      </span>
                      <span className="mini-offer-body">
                        <strong>{offer.title}</strong>
                        <span>
                          {offer.claimedCount} / {offer.giftsCount} ·{' '}
                          {formatMoney(offer.budget)}
                        </span>
                      </span>
                      <span
                        className={`mini-offer-status${offer.status === 'open' ? ' is-open' : ''}`}
                      >
                        {offer.status === 'open'
                          ? 'открыто'
                          : offer.status === 'matched'
                            ? 'пара'
                            : 'отменено'}
                      </span>
                      <ArrowUpRight size={14} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
