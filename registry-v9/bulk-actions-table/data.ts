export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'lost'

export type Lead = {
  id: string
  name: string
  company: string
  source: 'Website' | 'Referral' | 'Event' | 'Outbound'
  status: LeadStatus
  /** null while nobody owns the lead */
  owner: string | null
  /** YYYY-MM-DD */
  created: string
}

export const statuses: { value: LeadStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'qualified', label: 'Qualified' },
  { value: 'lost', label: 'Lost' },
]

export const owners = ['Maya Chen', 'Jonas Weber', 'Priya Shah', 'Tom Okafor']

export const TOTAL_LEADS = 1240

const firstNames = [
  'Ava',
  'Liam',
  'Sofia',
  'Noah',
  'Mia',
  'Ethan',
  'Isabella',
  'Lucas',
  'Amelia',
  'Mason',
  'Harper',
  'Elijah',
  'Charlotte',
  'James',
  'Evelyn',
  'Henry',
  'Emily',
  'Daniel',
  'Grace',
  'Leo',
  'Zoe',
  'Omar',
  'Nina',
  'Ravi',
]
const lastNames = [
  'Thompson',
  'Chen',
  'Patel',
  'Garcia',
  'Johnson',
  'Kim',
  'Rossi',
  'Martin',
  'Novak',
  'Lee',
  'Wilson',
  'Brown',
  'Davis',
  'Miller',
  'Moore',
  'Clark',
  'Lewis',
  'Walker',
  'Hall',
  'Young',
  'Silva',
  'Haddad',
  'Berg',
  'Iyer',
]
const companies = [
  'Northwind',
  'Globex',
  'Initech',
  'Umbrella',
  'Hooli',
  'Vandelay',
  'Acme',
  'Soylent',
  'Cyberdyne',
  'Tyrell',
  'Aperture',
  'Pied Piper',
  'Wonka',
  'Bluth Company',
  'Sterling Cooper',
  'Paper Street',
  'Oscorp',
  'Massive Dynamic',
  'Dunder Mifflin',
  'Monsters Inc',
]
const sources: Lead['source'][] = ['Website', 'Referral', 'Event', 'Outbound']
const statusWeights: [LeadStatus, number][] = [
  ['new', 0.4],
  ['contacted', 0.3],
  ['qualified', 0.18],
  ['lost', 0.12],
]

// Seeded, so the 1,240 leads are the same on every render and in tests
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function generateLeads(count = TOTAL_LEADS, seed = 42): Lead[] {
  const next = random(seed)
  const pick = <T>(list: readonly T[]) => list[Math.floor(next() * list.length)]
  const day = Date.UTC(2026, 10, 28)

  return Array.from({ length: count }, (_, i) => {
    let roll = next()
    const status =
      statusWeights.find(([, weight]) => (roll -= weight) < 0)?.[0] ?? 'new'
    const created = new Date(day - Math.floor(i / 14) * 86_400_000)
    return {
      id: `lead_${String(i + 1).padStart(4, '0')}`,
      name: `${pick(firstNames)} ${pick(lastNames)}`,
      company: pick(companies),
      source: pick(sources),
      status,
      owner: next() < 0.3 ? null : pick(owners),
      created: created.toISOString().slice(0, 10),
    }
  })
}
