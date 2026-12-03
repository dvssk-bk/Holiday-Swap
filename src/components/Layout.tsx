import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { Gift, HeartHandshake, House, LogOut, Plus, Sparkles, UserRound } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Avatar from './Avatar'
import Logo from './Logo'
import Snowfall from './Snowfall'
import { toast } from 'sonner'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `nav-link${isActive ? ' is-active' : ''}`

export default function Layout() {
  const { profile, signOut, isDemo } = useAuth()
  const navigate = useNavigate()

  const logout = async () => {
    try {
      await signOut()
      toast.success('До встречи в новом году!')
      navigate('/')
    } catch {
      toast.error('Не удалось выйти')
    }
  }

  return (
    <div className="app-shell">
      <Snowfall />
      <div className="ambient-glow" aria-hidden="true" />

      <header className="site-header">
        <div className="container header-inner">
          <Link to="/feed" className="logo-link" aria-label="Тайный Санта — на главную">
            <Logo />
          </Link>

          <nav className="main-nav" aria-label="Основная навигация">
            <NavLink to="/feed" className={navClass}>
              <House size={16} />
              Лента
            </NavLink>
            <NavLink to="/matches" className={navClass}>
              <HeartHandshake size={16} />
              Мои пары
            </NavLink>
          </nav>

          <div className="header-actions">
            <Link to="/offers/new" className="btn btn-primary btn-sm header-create">
              <Plus size={16} />
              <span>Создать</span>
            </Link>
            <Link to="/profile" className="user-chip" title="Мой профиль">
              <Avatar
                name={profile?.name ?? 'Я'}
                id={profile?.id}
                src={profile?.avatarUrl}
                size={34}
              />
              <span className="user-chip-name">{profile?.name}</span>
            </Link>
            <button className="icon-btn" onClick={logout} title="Выйти" aria-label="Выйти">
              <LogOut size={17} />
            </button>
          </div>
        </div>

        {isDemo && (
          <div className="demo-ribbon">
            <Sparkles size={13} />
            <span>
              Демо-режим: данные хранятся только в этом браузере. Подключите Supabase, чтобы
              обмениваться с друзьями.
            </span>
          </div>
        )}
      </header>

      <main className="site-main">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="footer-mark">✦</span>
          <span>Тайный Санта · тёплый обмен подарками и историями</span>
          <span className="footer-mark">✦</span>
        </div>
      </footer>

      <nav className="mobile-nav" aria-label="Мобильная навигация">
        <NavLink to="/feed" className={({ isActive }) => `mobile-nav-link${isActive ? ' is-active' : ''}`}>
          <House size={20} />
          <span>Лента</span>
        </NavLink>
        <NavLink
          to="/offers/new"
          className={({ isActive }) => `mobile-nav-link mobile-nav-create${isActive ? ' is-active' : ''}`}
        >
          <span className="mobile-create-icon">
            <Gift size={22} />
          </span>
          <span>Создать</span>
        </NavLink>
        <NavLink
          to="/matches"
          className={({ isActive }) => `mobile-nav-link${isActive ? ' is-active' : ''}`}
        >
          <HeartHandshake size={20} />
          <span>Пары</span>
        </NavLink>
        <NavLink
          to="/profile"
          className={({ isActive }) => `mobile-nav-link${isActive ? ' is-active' : ''}`}
        >
          <UserRound size={20} />
          <span>Профиль</span>
        </NavLink>
      </nav>
    </div>
  )
}
