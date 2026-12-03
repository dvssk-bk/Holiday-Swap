import { demoApi } from './demoApi'
import { isSupabaseConfigured } from './supabase'
import { supabaseApi } from './supabaseApi'
import type { Api } from './types'

export const api: Api = isSupabaseConfigured ? supabaseApi : demoApi

export const isDemoMode = api.mode === 'demo'
export const demoCredentials = { email: 'demo@secretsanta.ru', password: 'demo1234' }
