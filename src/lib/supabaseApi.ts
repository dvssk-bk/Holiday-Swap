import { supabase } from './supabase'
import type {
  Api,
  Claim,
  Contacts,
  ContactsInput,
  Match,
  Offer,
  OfferDetail,
  Profile,
  ProfileInput,
  SessionUser,
  Stats,
} from './types'

const s = supabase!

const AVATAR_URL_MARKER = '/storage/v1/object/public/avatars/'

function storagePathFromPublicUrl(url: string | null): string | null {
  if (!url) return null
  const index = url.indexOf(AVATAR_URL_MARKER)
  return index >= 0 ? url.slice(index + AVATAR_URL_MARKER.length) : null
}

interface ProfileRow {
  id: string
  name: string
  city: string | null
  about: string | null
  hobbies: string | null
  occupation: string | null
  character_traits: string | null
  favorite_colors: string | null
  avatar_url: string | null
  created_at: string
}

interface ContactsRow {
  user_id: string
  telegram: string | null
  phone: string | null
  link: string | null
  preferred: string | null
  updated_at: string
}

interface OfferRow {
  id: string
  owner_id: string
  title: string
  description: string | null
  gifts_count: number
  budget: number
  status: Offer['status']
  claimed_count: number
  created_at: string
  owner?: ProfileRow | null
}

interface ClaimRow {
  id: string
  offer_id: string
  user_id: string
  message: string | null
  created_at: string
  profile?: ProfileRow | null
}

interface MatchRow {
  id: string
  offer_id: string
  owner_id: string
  partner_id: string
  created_at: string
  offer?: OfferRow | null
  owner?: ProfileRow | null
  partner?: ProfileRow | null
}

function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    name: row.name,
    city: row.city,
    about: row.about,
    hobbies: row.hobbies,
    occupation: row.occupation,
    characterTraits: row.character_traits,
    favoriteColors: row.favorite_colors,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
  }
}

function mapContacts(row: ContactsRow): Contacts {
  return {
    userId: row.user_id,
    telegram: row.telegram,
    phone: row.phone,
    link: row.link,
    preferred: row.preferred,
    updatedAt: row.updated_at,
  }
}

function mapOffer(row: OfferRow, myClaim = false): Offer {
  return {
    id: row.id,
    ownerId: row.owner_id,
    title: row.title,
    description: row.description,
    giftsCount: row.gifts_count,
    budget: row.budget,
    status: row.status,
    claimedCount: row.claimed_count ?? 0,
    createdAt: row.created_at,
    owner: row.owner ? mapProfile(row.owner) : null,
    myClaim,
  }
}

function mapClaim(row: ClaimRow): Claim {
  return {
    id: row.id,
    offerId: row.offer_id,
    userId: row.user_id,
    message: row.message,
    createdAt: row.created_at,
    profile: row.profile ? mapProfile(row.profile) : null,
  }
}

async function requireUser(): Promise<SessionUser> {
  const { data } = await s.auth.getUser()
  if (!data.user) throw new Error('not_authenticated')
  return { id: data.user.id, email: data.user.email ?? '' }
}

const profilePayload = (input: ProfileInput) => ({
  name: input.name.trim(),
  city: input.city.trim() || null,
  about: input.about.trim() || null,
  hobbies: input.hobbies.trim() || null,
  occupation: input.occupation.trim() || null,
  character_traits: input.characterTraits.trim() || null,
  favorite_colors: input.favoriteColors.trim() || null,
})

const contactsPayload = (input: ContactsInput) => ({
  telegram: input.telegram.trim().replace(/^@/, '') || null,
  phone: input.phone.trim() || null,
  link: input.link.trim() || null,
  preferred: input.preferred.trim() || null,
})

export const supabaseApi: Api = {
  mode: 'supabase',

  async getUser() {
    const { data } = await s.auth.getSession()
    const user = data.session?.user
    if (!user) return null
    const meta = user.user_metadata as { name?: string } | undefined
    return { id: user.id, email: user.email ?? '', name: meta?.name }
  },

  async signUp(email, password, name) {
    const { data, error } = await s.auth.signUp({
      email,
      password,
      options: { data: { name } },
    })
    if (error) throw error
    return { needsConfirmation: !data.session }
  },

  async signIn(email, password) {
    const { error } = await s.auth.signInWithPassword({ email, password })
    if (error) throw error
  },

  async signOut() {
    const { error } = await s.auth.signOut()
    if (error) throw error
  },

  onAuthStateChange(callback) {
    const { data } = s.auth.onAuthStateChange(() => {
      // Supabase forbids awaiting auth calls inside the callback.
      setTimeout(callback, 0)
    })
    return () => data.subscription.unsubscribe()
  },

  async getProfile(id) {
    const { data, error } = await s
      .from('profiles')
      .select('*')
      .eq('id', id)
      .maybeSingle<ProfileRow>()
    if (error) throw error
    return data ? mapProfile(data) : null
  },

  async saveProfile(input) {
    const user = await requireUser()
    const { data, error } = await s
      .from('profiles')
      .upsert({ id: user.id, ...profilePayload(input) }, { onConflict: 'id' })
      .select()
      .single<ProfileRow>()
    if (error) throw error
    return mapProfile(data)
  },

  async uploadAvatar(file) {
    const user = await requireUser()
    const extension =
      file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
    const path = `${user.id}/avatar-${Date.now()}.${extension}`
    const bucket = s.storage.from('avatars')

    const { data: current } = await s
      .from('profiles')
      .select('avatar_url')
      .eq('id', user.id)
      .maybeSingle<{ avatar_url: string | null }>()

    const { error: uploadError } = await bucket.upload(path, file, {
      contentType: file.type || 'image/jpeg',
      // Each upload gets a unique filename, so it can be cached for a year:
      // repeat views then barely consume storage egress.
      cacheControl: '31536000',
      upsert: false,
    })
    if (uploadError) throw uploadError

    const { data: publicUrlData } = bucket.getPublicUrl(path)
    const { data, error } = await s
      .from('profiles')
      .update({ avatar_url: publicUrlData.publicUrl })
      .eq('id', user.id)
      .select()
      .single<ProfileRow>()

    if (error) {
      await bucket.remove([path])
      throw error
    }

    const oldPath = storagePathFromPublicUrl(current?.avatar_url ?? null)
    if (oldPath) await bucket.remove([oldPath])

    return mapProfile(data)
  },

  async removeAvatar() {
    const user = await requireUser()
    const { data: current, error: readError } = await s
      .from('profiles')
      .select('avatar_url')
      .eq('id', user.id)
      .maybeSingle<{ avatar_url: string | null }>()
    if (readError) throw readError

    const { data, error } = await s
      .from('profiles')
      .update({ avatar_url: null })
      .eq('id', user.id)
      .select()
      .single<ProfileRow>()
    if (error) throw error

    const oldPath = storagePathFromPublicUrl(current?.avatar_url ?? null)
    if (oldPath) await s.storage.from('avatars').remove([oldPath])

    return mapProfile(data)
  },

  async getContacts(userId) {
    const { data, error } = await s
      .from('contacts')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle<ContactsRow>()
    if (error) throw error
    return data ? mapContacts(data) : null
  },

  async saveContacts(input) {
    const user = await requireUser()
    const { data, error } = await s
      .from('contacts')
      .upsert({ user_id: user.id, ...contactsPayload(input) }, { onConflict: 'user_id' })
      .select()
      .single<ContactsRow>()
    if (error) throw error
    return mapContacts(data)
  },

  async listOffers() {
    const user = await requireUser()
    const { data, error } = await s
      .from('offers')
      .select('*, owner:profiles(*)')
      .order('created_at', { ascending: false })
    if (error) throw error

    const { data: myClaims } = await s
      .from('claims')
      .select('offer_id')
      .eq('user_id', user.id)
    const claimed = new Set((myClaims ?? []).map((c: { offer_id: string }) => c.offer_id))

    return ((data ?? []) as OfferRow[]).map((row) => mapOffer(row, claimed.has(row.id)))
  },

  async getOffer(id) {
    const user = await requireUser()
    const { data, error } = await s
      .from('offers')
      .select('*, owner:profiles(*)')
      .eq('id', id)
      .maybeSingle<OfferRow>()
    if (error) throw error
    if (!data) return null

    const { data: claims, error: claimsError } = await s
      .from('claims')
      .select('*, profile:profiles(*)')
      .eq('offer_id', id)
      .order('created_at', { ascending: true })
    if (claimsError) throw claimsError

    const claimRows = (claims ?? []) as ClaimRow[]
    const detail: OfferDetail = {
      ...mapOffer(data, claimRows.some((c) => c.user_id === user.id)),
      claims: claimRows.map(mapClaim),
    }
    return detail
  },

  async createOffer(input) {
    const user = await requireUser()
    const { data, error } = await s
      .from('offers')
      .insert({
        owner_id: user.id,
        title: input.title.trim(),
        description: input.description.trim() || null,
        gifts_count: input.giftsCount,
        budget: input.budget,
      })
      .select()
      .single<OfferRow>()
    if (error) throw error
    return mapOffer(data)
  },

  async cancelOffer(id) {
    const user = await requireUser()
    const { error } = await s
      .from('offers')
      .update({ status: 'cancelled' })
      .eq('id', id)
      .eq('owner_id', user.id)
    if (error) throw error
  },

  async claimOffer(id, message) {
    const { data, error } = await s.rpc('claim_offer', {
      p_offer_id: id,
      p_message: message.trim() || null,
    })
    if (error) throw error
    const result = data as { matched?: boolean } | null
    return { matched: Boolean(result?.matched) }
  },

  async listMatches() {
    const user = await requireUser()
    const { data, error } = await s
      .from('matches')
      .select(
        '*, offer:offers(*), owner:profiles!matches_owner_id_fkey(*), partner:profiles!matches_partner_id_fkey(*)',
      )
      .order('created_at', { ascending: false })
    if (error) throw error

    const rows = (data ?? []) as MatchRow[]
    const matches = await Promise.all(
      rows.map(async (row): Promise<Match | null> => {
        const iAmOwner = row.owner_id === user.id
        const partnerRow = iAmOwner ? row.partner : row.owner
        if (!partnerRow) return null
        let contact: Contacts | null = null
        try {
          contact = await supabaseApi.getContacts(partnerRow.id)
        } catch {
          contact = null
        }
        const offer = row.offer
        return {
          id: row.id,
          offerId: row.offer_id,
          ownerId: row.owner_id,
          partnerId: row.partner_id,
          createdAt: row.created_at,
          myRole: iAmOwner ? 'owner' : 'partner',
          partner: mapProfile(partnerRow),
          offerTitle: offer?.title ?? 'Обмен подарками',
          budget: offer?.budget ?? 0,
          giftsCount: offer?.gifts_count ?? 1,
          contact,
        }
      }),
    )
    return matches.filter((m): m is Match => m !== null)
  },

  async getStats() {
    const [people, open, gifts] = await Promise.all([
      s.from('profiles').select('*', { count: 'exact', head: true }),
      s.from('offers').select('*', { count: 'exact', head: true }).eq('status', 'open'),
      s.from('offers').select('gifts_count').neq('status', 'cancelled'),
    ])
    const giftCount = ((gifts.data ?? []) as Array<{ gifts_count: number }>).reduce(
      (sum, row) => sum + row.gifts_count,
      0,
    )
    const stats: Stats = {
      participants: people.count ?? 0,
      openOffers: open.count ?? 0,
      gifts: giftCount,
    }
    return stats
  },
}
