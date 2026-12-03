export type OfferStatus = 'open' | 'matched' | 'cancelled'

export interface SessionUser {
  id: string
  email: string
  name?: string
}

export interface Profile {
  id: string
  name: string
  city: string | null
  about: string | null
  hobbies: string | null
  occupation: string | null
  characterTraits: string | null
  favoriteColors: string | null
  avatarUrl: string | null
  createdAt: string
}

export interface Contacts {
  userId: string
  telegram: string | null
  phone: string | null
  link: string | null
  preferred: string | null
  updatedAt: string
}

export interface Offer {
  id: string
  ownerId: string
  title: string
  description: string | null
  giftsCount: number
  budget: number
  status: OfferStatus
  claimedCount: number
  createdAt: string
  owner: Profile | null
  myClaim: boolean
}

export interface Claim {
  id: string
  offerId: string
  userId: string
  message: string | null
  createdAt: string
  profile: Profile | null
}

export interface OfferDetail extends Offer {
  claims: Claim[]
}

export interface Match {
  id: string
  offerId: string
  ownerId: string
  partnerId: string
  createdAt: string
  myRole: 'owner' | 'partner'
  partner: Profile
  offerTitle: string
  budget: number
  giftsCount: number
  contact: Contacts | null
}

export interface ProfileInput {
  name: string
  city: string
  about: string
  hobbies: string
  occupation: string
  characterTraits: string
  favoriteColors: string
}

export interface ContactsInput {
  telegram: string
  phone: string
  link: string
  preferred: string
}

export interface OfferInput {
  title: string
  description: string
  giftsCount: number
  budget: number
}

export interface Stats {
  participants: number
  openOffers: number
  gifts: number
}

export interface Api {
  mode: 'supabase' | 'demo'
  getUser(): Promise<SessionUser | null>
  signUp(email: string, password: string, name: string): Promise<{ needsConfirmation: boolean }>
  signIn(email: string, password: string): Promise<void>
  signOut(): Promise<void>
  onAuthStateChange(callback: () => void): () => void
  getProfile(id: string): Promise<Profile | null>
  saveProfile(input: ProfileInput): Promise<Profile>
  uploadAvatar(file: Blob): Promise<Profile>
  removeAvatar(): Promise<Profile>
  getContacts(userId: string): Promise<Contacts | null>
  saveContacts(input: ContactsInput): Promise<Contacts>
  listOffers(): Promise<Offer[]>
  getOffer(id: string): Promise<OfferDetail | null>
  createOffer(input: OfferInput): Promise<Offer>
  cancelOffer(id: string): Promise<void>
  claimOffer(id: string, message: string): Promise<{ matched: boolean }>
  listMatches(): Promise<Match[]>
  getStats(): Promise<Stats>
}
