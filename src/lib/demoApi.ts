import type {
  Api,
  Claim,
  Contacts,
  Match,
  Offer,
  OfferDetail,
  Profile,
  Stats,
} from './types'

const DB_KEY = 'secret_santa_demo_db_v1'
const SESSION_KEY = 'secret_santa_demo_session_v1'

export const DEMO_EMAIL = 'demo@secretsanta.ru'
export const DEMO_PASSWORD = 'demo1234'

interface DemoUser {
  id: string
  email: string
  password: string
  name: string
}

interface DemoDb {
  users: DemoUser[]
  profiles: Profile[]
  contacts: Contacts[]
  offers: Array<Omit<Offer, 'owner' | 'myClaim' | 'claimedCount'> & { claimedCount: number }>
  claims: Claim[]
  matches: Match[]
}

const iso = (daysAgo = 0, hoursAgo = 0): string =>
  new Date(Date.now() - daysAgo * 86400000 - hoursAgo * 3600000).toISOString()

function profile(
  id: string,
  name: string,
  city: string,
  about: string,
  hobbies: string,
  occupation: string,
  traits: string,
  colors: string,
  createdAt: string,
): Profile {
  return {
    id,
    name,
    city,
    about,
    hobbies,
    occupation,
    characterTraits: traits,
    favoriteColors: colors,
    avatarUrl: null,
    createdAt,
  }
}

function readFileAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('avatar_read_failed'))
    reader.readAsDataURL(file)
  })
}

function createSeed(): DemoDb {
  const anna = profile(
    'u-anna',
    'Анна',
    'Санкт-Петербург',
    'Верю, что подарок — это не вещь, а внимание. Люблю долгие прогулки по набережным, утренний кофе и маленькие ритуалы, которые делают зиму уютнее.',
    'Керамика, современная проза, ботаническая иллюстрация, лыжи',
    'Иллюстратор и преподаватель рисования',
    'Спокойная, внимательная к деталям, ценю искренность и лёгкий юмор',
    'Тёплый песочный, лесной зелёный, приглушённое золото',
    iso(40),
  )

  const mikhail = profile(
    'u-mikhail',
    'Михаил',
    'Москва',
    'Люблю собирать людей за одним столом и придумывать подарки, которые хочется использовать каждый день. Зимой бегаю по утрам и печурю хлеб.',
    'Бег, настольные игры, керамическая посуда, спецкофе',
    'Продуктовый дизайнер',
    'Любопытный, собранный, с тихим чувством юмора',
    'Графит, изумруд, тёплый белый',
    iso(60),
  )

  const sofia = profile(
    'u-sofia',
    'София',
    'Казань',
    'Делаю керамику и верю в подарки, которые можно потрогать. Люблю чайные церемонии, винтажные открытки и снег в городе.',
    'Керамика, чай, фотоплёнка, йога',
    'Керамист',
    'Мечтательная, тёплая, немного интроверт',
    'Терракота, оливковый, молочный',
    iso(25),
  )

  const ivan = profile(
    'u-ivan',
    'Иван',
    'Новосибирск',
    'Книжный человек и автор коротких рассказов. Собираю красивые издания, варю какао с перцем и катаюсь на сноуборде.',
    'Книги, какао, сноуборд, джаз',
    'Редактор',
    'Вдумчивый, спокойный, ценю хорошие истории',
    'Тёмно-синий, медный, кремовый',
    iso(18),
  )

  const elena = profile(
    'u-elena',
    'Елена',
    'Екатеринбург',
    'Рукодельница и путешественница. В подарках ценю смысл: вещь, сделанная руками, для меня дороже случайной покупки.',
    'Вязание, походы, керамика, крафтовый шоколад',
    'Архитектор',
    'Открытая, энергичная, люблю сюрпризы',
    'Бордовый, горчичный, глубокий зелёный',
    iso(12),
  )

  const profiles = [anna, mikhail, sofia, ivan, elena]

  const contacts: Contacts[] = [
    {
      userId: 'u-anna',
      telegram: 'anna_winter',
      phone: null,
      link: 'https://t.me/anna_winter',
      preferred: 'Telegram',
      updatedAt: iso(30),
    },
    {
      userId: 'u-mikhail',
      telegram: 'mikhail_makes',
      phone: null,
      link: 'https://t.me/mikhail_makes',
      preferred: 'Telegram',
      updatedAt: iso(50),
    },
    {
      userId: 'u-sofia',
      telegram: 'sofia_clay',
      phone: '+7 900 123-45-67',
      link: 'https://t.me/sofia_clay',
      preferred: 'Telegram',
      updatedAt: iso(20),
    },
    {
      userId: 'u-ivan',
      telegram: 'ivan_reads',
      phone: null,
      link: null,
      preferred: 'Telegram',
      updatedAt: iso(15),
    },
    {
      userId: 'u-elena',
      telegram: 'elena_handmade',
      phone: null,
      link: 'https://t.me/elena_handmade',
      preferred: 'Telegram',
      updatedAt: iso(10),
    },
  ]

  const offers: DemoDb['offers'] = [
    {
      id: 'o-1',
      ownerId: 'u-mikhail',
      title: 'Три тёплых подарка к Новому году',
      description:
        'Готов сделать три небольших подарка по 1 000 ₽. Люблю, когда подарок связан с человеком: соберу набор под ваши увлечения — от посуды ручной работы до спецкофе и книги. Отвечу взаимностью на ваш подарок той же стоимости.',
      giftsCount: 3,
      budget: 1000,
      status: 'open',
      claimedCount: 1,
      createdAt: iso(2),
    },
    {
      id: 'o-2',
      ownerId: 'u-sofia',
      title: 'Один подарок с сюрпризом',
      description:
        'Сделаю один подарок на 1 500 ₽ и вложу открытку от руки. Если вам откликается керамика, чай или что-то тёплое и тактильное — буду рада обменяться.',
      giftsCount: 1,
      budget: 1500,
      status: 'open',
      claimedCount: 0,
      createdAt: iso(0, 5),
    },
    {
      id: 'o-3',
      ownerId: 'u-ivan',
      title: 'Книги, какао и плед',
      description:
        'Готов собрать два подарка по 800 ₽: книга по вашему вкусу, какао и что-нибудь маленькое, но важное. Расскажите, что вы любите читать — подберу с душой.',
      giftsCount: 2,
      budget: 800,
      status: 'open',
      claimedCount: 0,
      createdAt: iso(1, 3),
    },
    {
      id: 'o-4',
      ownerId: 'u-elena',
      title: 'Рукодельный обмен',
      description:
        'Свяжу или соберу два подарка по 1 200 ₽. Ценю вещи с историей, поэтому добавлю к каждому маленькую записку о том, почему выбрала именно это.',
      giftsCount: 2,
      budget: 1200,
      status: 'matched',
      claimedCount: 2,
      createdAt: iso(6),
    },
    {
      id: 'o-5',
      ownerId: 'u-anna',
      title: 'Два подарка для вдохновения',
      description:
        'Соберу два набора по 1 000 ₽: что-то для творчества и что-то для уюта. Люблю дарить книги об искусстве, красивые блокноты и мелочи для стола.',
      giftsCount: 2,
      budget: 1000,
      status: 'open',
      claimedCount: 0,
      createdAt: iso(3),
    },
  ]

  const claims: Claim[] = [
    {
      id: 'c-1',
      offerId: 'o-1',
      userId: 'u-sofia',
      message: 'С радостью! Обожаю посуду и спецкофе — расскажу о своих вкусах в профиле.',
      createdAt: iso(1, 6),
      profile: sofia,
    },
    {
      id: 'c-2',
      offerId: 'o-4',
      userId: 'u-mikhail',
      message: 'Буду рад обменяться рукодельными подарками.',
      createdAt: iso(5),
      profile: mikhail,
    },
    {
      id: 'c-3',
      offerId: 'o-4',
      userId: 'u-ivan',
      message: 'Отличная идея. Люблю вещи с историей.',
      createdAt: iso(4),
      profile: ivan,
    },
  ]

  const matches: Match[] = [
    {
      id: 'm-1',
      offerId: 'o-4',
      ownerId: 'u-elena',
      partnerId: 'u-mikhail',
      createdAt: iso(4),
      myRole: 'partner',
      partner: elena,
      offerTitle: 'Рукодельный обмен',
      budget: 1200,
      giftsCount: 2,
      contact: contacts.find((c) => c.userId === 'u-elena') ?? null,
    },
    {
      id: 'm-2',
      offerId: 'o-4',
      ownerId: 'u-elena',
      partnerId: 'u-ivan',
      createdAt: iso(4),
      myRole: 'partner',
      partner: elena,
      offerTitle: 'Рукодельный обмен',
      budget: 1200,
      giftsCount: 2,
      contact: contacts.find((c) => c.userId === 'u-elena') ?? null,
    },
  ]

  return {
    users: [
      { id: 'u-anna', email: DEMO_EMAIL, password: DEMO_PASSWORD, name: 'Анна' },
      { id: 'u-mikhail', email: 'mikhail@example.com', password: 'demo1234', name: 'Михаил' },
      { id: 'u-sofia', email: 'sofia@example.com', password: 'demo1234', name: 'София' },
      { id: 'u-ivan', email: 'ivan@example.com', password: 'demo1234', name: 'Иван' },
      { id: 'u-elena', email: 'elena@example.com', password: 'demo1234', name: 'Елена' },
    ],
    profiles,
    contacts,
    offers,
    claims,
    matches,
  }
}

function loadDb(): DemoDb {
  try {
    const raw = localStorage.getItem(DB_KEY)
    if (raw) return JSON.parse(raw) as DemoDb
  } catch {
    // Ignore corrupted storage and reseed below.
  }
  const seed = createSeed()
  saveDb(seed)
  return seed
}

function saveDb(db: DemoDb): void {
  localStorage.setItem(DB_KEY, JSON.stringify(db))
}

function getSessionId(): string | null {
  return localStorage.getItem(SESSION_KEY)
}

function setSessionId(id: string | null): void {
  if (id) localStorage.setItem(SESSION_KEY, id)
  else localStorage.removeItem(SESSION_KEY)
}

function requireSession(db: DemoDb): DemoUser {
  const id = getSessionId()
  const user = id ? db.users.find((u) => u.id === id) : undefined
  if (!user) throw new Error('not_authenticated')
  return user
}

function findProfile(db: DemoDb, id: string): Profile | null {
  return db.profiles.find((p) => p.id === id) ?? null
}

function offerClaims(db: DemoDb, offerId: string): Claim[] {
  return db.claims.filter((c) => c.offerId === offerId)
}

function toOffer(db: DemoDb, row: DemoDb['offers'][number], uid: string): Offer {
  return {
    ...row,
    claimedCount: offerClaims(db, row.id).length,
    owner: findProfile(db, row.ownerId),
    myClaim: db.claims.some((c) => c.offerId === row.id && c.userId === uid),
  }
}

export const demoApi: Api = {
  mode: 'demo',

  async getUser() {
    const db = loadDb()
    const id = getSessionId()
    const user = id ? db.users.find((u) => u.id === id) : undefined
    return user ? { id: user.id, email: user.email, name: user.name } : null
  },

  async signUp(email, password, name) {
    const db = loadDb()
    const normalized = email.trim().toLowerCase()
    if (db.users.some((u) => u.email.toLowerCase() === normalized)) {
      throw new Error('User already registered')
    }
    const id = `u-${crypto.randomUUID()}`
    db.users.push({ id, email: normalized, password, name: name.trim() })
    saveDb(db)
    setSessionId(id)
    return { needsConfirmation: false }
  },

  async signIn(email, password) {
    const db = loadDb()
    const normalized = email.trim().toLowerCase()
    const user = db.users.find((u) => u.email.toLowerCase() === normalized)
    if (!user || user.password !== password) throw new Error('Invalid login credentials')
    setSessionId(user.id)
  },

  async signOut() {
    setSessionId(null)
  },

  onAuthStateChange() {
    return () => undefined
  },

  async getProfile(id) {
    return findProfile(loadDb(), id)
  },

  async saveProfile(input) {
    const db = loadDb()
    const user = requireSession(db)
    const existing = db.profiles.find((p) => p.id === user.id)
    const next: Profile = {
      id: user.id,
      name: input.name.trim(),
      city: input.city.trim() || null,
      about: input.about.trim() || null,
      hobbies: input.hobbies.trim() || null,
      occupation: input.occupation.trim() || null,
      characterTraits: input.characterTraits.trim() || null,
      favoriteColors: input.favoriteColors.trim() || null,
      avatarUrl: existing?.avatarUrl ?? null,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    }
    db.profiles = db.profiles.filter((p) => p.id !== user.id)
    db.profiles.push(next)
    saveDb(db)
    return next
  },

  async uploadAvatar(file) {
    const db = loadDb()
    const user = requireSession(db)
    const existing = findProfile(db, user.id)
    if (!existing) throw new Error('profile_not_found')
    const avatarUrl = await readFileAsDataUrl(file)
    const next: Profile = { ...existing, avatarUrl }
    db.profiles = db.profiles.map((p) => (p.id === user.id ? next : p))
    saveDb(db)
    return next
  },

  async removeAvatar() {
    const db = loadDb()
    const user = requireSession(db)
    const existing = findProfile(db, user.id)
    if (!existing) throw new Error('profile_not_found')
    const next: Profile = { ...existing, avatarUrl: null }
    db.profiles = db.profiles.map((p) => (p.id === user.id ? next : p))
    saveDb(db)
    return next
  },

  async getContacts(userId) {
    const db = loadDb()
    const uid = getSessionId()
    if (!uid) throw new Error('not_authenticated')
    const allowed =
      uid === userId ||
      db.matches.some(
        (m) =>
          (m.ownerId === uid && m.partnerId === userId) ||
          (m.partnerId === uid && m.ownerId === userId),
      )
    if (!allowed) throw new Error('Недостаточно прав для просмотра контактов')
    return db.contacts.find((c) => c.userId === userId) ?? null
  },

  async saveContacts(input) {
    const db = loadDb()
    const user = requireSession(db)
    const next: Contacts = {
      userId: user.id,
      telegram: input.telegram.trim().replace(/^@/, '') || null,
      phone: input.phone.trim() || null,
      link: input.link.trim() || null,
      preferred: input.preferred.trim() || null,
      updatedAt: new Date().toISOString(),
    }
    db.contacts = db.contacts.filter((c) => c.userId !== user.id)
    db.contacts.push(next)
    saveDb(db)
    return next
  },

  async listOffers() {
    const db = loadDb()
    const uid = getSessionId() ?? ''
    return db.offers
      .filter((o) => o.status !== 'cancelled')
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((o) => toOffer(db, o, uid))
  },

  async getOffer(id) {
    const db = loadDb()
    const uid = getSessionId() ?? ''
    const row = db.offers.find((o) => o.id === id)
    if (!row) return null
    const claims = offerClaims(db, id).map((c) => ({
      ...c,
      profile: findProfile(db, c.userId),
    }))
    const detail: OfferDetail = {
      ...toOffer(db, row, uid),
      claims,
    }
    return detail
  },

  async createOffer(input) {
    const db = loadDb()
    const user = requireSession(db)
    const row: DemoDb['offers'][number] = {
      id: `o-${crypto.randomUUID()}`,
      ownerId: user.id,
      title: input.title.trim(),
      description: input.description.trim() || null,
      giftsCount: input.giftsCount,
      budget: input.budget,
      status: 'open',
      claimedCount: 0,
      createdAt: new Date().toISOString(),
    }
    db.offers.push(row)
    saveDb(db)
    return toOffer(db, row, user.id)
  },

  async cancelOffer(id) {
    const db = loadDb()
    const user = requireSession(db)
    const row = db.offers.find((o) => o.id === id)
    if (!row || row.ownerId !== user.id) throw new Error('Недостаточно прав')
    if (row.status === 'matched') throw new Error('Нельзя отменить уже состоявшуюся пару')
    row.status = 'cancelled'
    saveDb(db)
  },

  async claimOffer(id, message) {
    const db = loadDb()
    const user = requireSession(db)
    const offer = db.offers.find((o) => o.id === id)
    if (!offer) throw new Error('offer_not_found')
    if (offer.status !== 'open') throw new Error('offer_closed')
    if (offer.ownerId === user.id) throw new Error('own_offer')
    if (db.claims.some((c) => c.offerId === id && c.userId === user.id)) {
      throw new Error('already_claimed')
    }
    const current = offerClaims(db, id)
    if (current.length >= offer.giftsCount) throw new Error('offer_full')

    db.claims.push({
      id: `c-${crypto.randomUUID()}`,
      offerId: id,
      userId: user.id,
      message: message.trim() || null,
      createdAt: new Date().toISOString(),
      profile: findProfile(db, user.id),
    })

    const nowFull = current.length + 1 >= offer.giftsCount
    if (nowFull) {
      offer.status = 'matched'
      const everyone = db.claims.filter((c) => c.offerId === id)
      for (const claim of everyone) {
        const already = db.matches.some(
          (m) => m.offerId === id && m.partnerId === claim.userId,
        )
        if (!already) {
          db.matches.push({
            id: `m-${crypto.randomUUID()}`,
            offerId: id,
            ownerId: offer.ownerId,
            partnerId: claim.userId,
            createdAt: new Date().toISOString(),
            myRole: 'partner',
            partner: findProfile(db, offer.ownerId) ?? requireSessionProfile(db, offer.ownerId),
            offerTitle: offer.title,
            budget: offer.budget,
            giftsCount: offer.giftsCount,
            contact: db.contacts.find((c) => c.userId === offer.ownerId) ?? null,
          })
        }
      }
    }

    saveDb(db)
    return { matched: nowFull }
  },

  async listMatches() {
    const db = loadDb()
    const uid = getSessionId()
    if (!uid) throw new Error('not_authenticated')
    return db.matches
      .filter((m) => m.ownerId === uid || m.partnerId === uid)
      .map((m) => {
        const partnerId = m.ownerId === uid ? m.partnerId : m.ownerId
        const partner = findProfile(db, partnerId)
        if (!partner) return null
        const offer = db.offers.find((o) => o.id === m.offerId)
        return {
          ...m,
          myRole: m.ownerId === uid ? ('owner' as const) : ('partner' as const),
          partner,
          offerTitle: offer?.title ?? m.offerTitle,
          budget: offer?.budget ?? m.budget,
          giftsCount: offer?.giftsCount ?? m.giftsCount,
          contact: db.contacts.find((c) => c.userId === partnerId) ?? null,
        }
      })
      .filter((m): m is Match => m !== null)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },

  async getStats(): Promise<Stats> {
    const db = loadDb()
    return {
      participants: db.profiles.length,
      openOffers: db.offers.filter((o) => o.status === 'open').length,
      gifts: db.offers
        .filter((o) => o.status !== 'cancelled')
        .reduce((sum, o) => sum + o.giftsCount, 0),
    }
  },
}

function requireSessionProfile(db: DemoDb, id: string): Profile {
  const profile = findProfile(db, id)
  if (!profile) throw new Error('profile_not_found')
  return profile
}
