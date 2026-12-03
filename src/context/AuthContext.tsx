import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { api } from '../lib/api'
import type { Profile, SessionUser } from '../lib/types'

interface AuthContextValue {
  user: SessionUser | null
  profile: Profile | null
  loading: boolean
  isDemo: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (
    email: string,
    password: string,
    name: string,
  ) => Promise<{ needsConfirmation: boolean }>
  signOut: () => Promise<void>
  refresh: () => Promise<void>
  setProfile: (profile: Profile) => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null)
  const [profile, setProfile] = useState<Profile | null>(null)
  const [loading, setLoading] = useState(true)
  const mounted = useRef(true)

  const refresh = useCallback(async () => {
    try {
      const nextUser = await api.getUser()
      if (!mounted.current) return
      setUser(nextUser)
      if (nextUser) {
        const nextProfile = await api.getProfile(nextUser.id)
        if (mounted.current) setProfile(nextProfile)
      } else {
        setProfile(null)
      }
    } catch (error) {
      console.error('Не удалось загрузить сессию', error)
      if (mounted.current) {
        setUser(null)
        setProfile(null)
      }
    } finally {
      if (mounted.current) setLoading(false)
    }
  }, [])

  useEffect(() => {
    mounted.current = true
    void refresh()
    const unsubscribe = api.onAuthStateChange(() => {
      void refresh()
    })
    return () => {
      mounted.current = false
      unsubscribe()
    }
  }, [refresh])

  const signIn = useCallback(
    async (email: string, password: string) => {
      await api.signIn(email, password)
      await refresh()
    },
    [refresh],
  )

  const signUp = useCallback(
    async (email: string, password: string, name: string) => {
      const result = await api.signUp(email, password, name)
      if (!result.needsConfirmation) await refresh()
      return result
    },
    [refresh],
  )

  const signOut = useCallback(async () => {
    await api.signOut()
    setUser(null)
    setProfile(null)
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      loading,
      isDemo: api.mode === 'demo',
      signIn,
      signUp,
      signOut,
      refresh,
      setProfile,
    }),
    [user, profile, loading, signIn, signUp, signOut, refresh],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth должен использоваться внутри AuthProvider')
  return context
}
