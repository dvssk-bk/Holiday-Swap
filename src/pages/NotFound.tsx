import { Link } from 'react-router-dom'
import { ArrowLeft, Snowflake } from 'lucide-react'
import Snowfall from '../components/Snowfall'
import Logo from '../components/Logo'

export default function NotFound() {
  return (
    <div className="not-found">
      <Snowfall density={0.7} />
      <div className="landing-aurora" aria-hidden="true" />
      <div className="not-found-inner">
        <Logo />
        <span className="not-found-code">404</span>
        <h1>Эта страница затерялась в снегах</h1>
        <p>Возможно, ссылка устарела или предложение уже растаяло.</p>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} />
          На главную
        </Link>
        <span className="not-found-flake">
          <Snowflake size={18} />
        </span>
      </div>
    </div>
  )
}
