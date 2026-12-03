import { useEffect, type ReactNode } from 'react'
import {
  HashRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Landing from './pages/Landing'
import AuthPage from './pages/AuthPage'
import Onboarding from './pages/Onboarding'
import Feed from './pages/Feed'
import NewOffer from './pages/NewOffer'
import OfferDetail from './pages/OfferDetail'
import Matches from './pages/Matches'
import ProfilePage from './pages/ProfilePage'
import NotFound from './pages/NotFound'
import Splash from './components/Splash'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [pathname])
  return null
}

function RequireUser({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <Splash />
  if (!user) return <Navigate to="/auth" replace />
  return <>{children}</>
}

function RequireProfile({ children }: { children: ReactNode }) {
  const { user, profile, loading } = useAuth()
  if (loading) return <Splash />
  if (!user) return <Navigate to="/auth" replace />
  if (!profile) return <Navigate to="/onboarding" replace />
  return <>{children}</>
}

function HomeRedirect() {
  const { user, profile, loading } = useAuth()
  if (loading) return <Splash />
  if (user) return <Navigate to={profile ? '/feed' : '/onboarding'} replace />
  return <Landing />
}

function AuthRedirect() {
  const { user, profile, loading } = useAuth()
  if (loading) return <Splash />
  if (user) return <Navigate to={profile ? '/feed' : '/onboarding'} replace />
  return <AuthPage />
}

export default function App() {
  return (
    <HashRouter>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/auth" element={<AuthRedirect />} />
        <Route
          path="/onboarding"
          element={
            <RequireUser>
              <Onboarding />
            </RequireUser>
          }
        />
        <Route
          element={
            <RequireProfile>
              <Layout />
            </RequireProfile>
          }
        >
          <Route path="/feed" element={<Feed />} />
          <Route path="/offers/new" element={<NewOffer />} />
          <Route path="/offers/:id" element={<OfferDetail />} />
          <Route path="/matches" element={<Matches />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </HashRouter>
  )
}
