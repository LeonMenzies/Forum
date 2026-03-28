import { Build, BuildEntry, BuildEntryPhoto, BuildCategory, BuildVisibility } from '@/types'
import { createClient } from '@/lib/supabase/server'
import { slugify } from '@/lib/utils'

// ---------------------------------------------------------------------------
// Seed data
// ---------------------------------------------------------------------------

const SEED_PHOTOS: Record<string, BuildEntryPhoto[]> = {
  'entry-001': [
    {
      id: 'photo-001',
      entry_id: 'entry-001',
      storage_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800',
      storage_path: 'seed/photo-001.jpg',
      width: 800,
      height: 534,
      caption: 'The donor frame before any work started',
      sort_order: 0,
      blurhash: 'LGF5?xYk^6#M@-5c,1J5@[or[Q6.',
    },
    {
      id: 'photo-002',
      entry_id: 'entry-001',
      storage_url: 'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?w=800',
      storage_path: 'seed/photo-002.jpg',
      width: 800,
      height: 534,
      caption: 'Donor components stripped',
      sort_order: 1,
      blurhash: 'L9RSAH_N4n?b9FRiRjxu~qWBM{t7',
    },
  ],
  'entry-002': [
    {
      id: 'photo-003',
      entry_id: 'entry-002',
      storage_url: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=800',
      storage_path: 'seed/photo-003.jpg',
      width: 800,
      height: 534,
      caption: 'New groupset laid out',
      sort_order: 0,
      blurhash: 'L6PZfSi_.AyE_3t7t7R**0o#DgR4',
    },
  ],
  'entry-003': [
    {
      id: 'photo-004',
      entry_id: 'entry-003',
      storage_url: 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=800',
      storage_path: 'seed/photo-004.jpg',
      width: 800,
      height: 534,
      caption: 'Frame after powder coat',
      sort_order: 0,
      blurhash: 'LHF~1G~q9FD%?bM{RjWB4nxuWBxu',
    },
    {
      id: 'photo-005',
      entry_id: 'entry-003',
      storage_url: 'https://images.unsplash.com/photo-1507035895480-2b3156c31fc8?w=800',
      storage_path: 'seed/photo-005.jpg',
      width: 800,
      height: 534,
      caption: 'Color matched bar tape',
      sort_order: 1,
      blurhash: 'L9RSAH_N4n?b9FRiRjxu~qWBM{t7',
    },
    {
      id: 'photo-006',
      entry_id: 'entry-003',
      storage_url: 'https://images.unsplash.com/photo-1623005330806-a0f6edd5da4b?w=800',
      storage_path: 'seed/photo-006.jpg',
      width: 800,
      height: 1200,
      caption: 'Complete build, first ride',
      sort_order: 2,
      blurhash: 'LCF~WR~q00IU%MRjt7D%009Fxu%M',
    },
  ],
  'entry-004': [
    {
      id: 'photo-007',
      entry_id: 'entry-004',
      storage_url: 'https://images.unsplash.com/photo-1593764592116-bfb2a97c642a?w=800',
      storage_path: 'seed/photo-007.jpg',
      width: 800,
      height: 534,
      caption: 'Steel frameset from 1987',
      sort_order: 0,
      blurhash: 'L5H2EC=PM+yV0g-mq.wG9c010J}I',
    },
  ],
  'entry-005': [
    {
      id: 'photo-008',
      entry_id: 'entry-005',
      storage_url: 'https://images.unsplash.com/photo-1571333250630-f0230c320b6d?w=800',
      storage_path: 'seed/photo-008.jpg',
      width: 800,
      height: 534,
      caption: '3D printed carbon fiber guide',
      sort_order: 0,
      blurhash: 'LKN]Rv%2Tw=w]~RBVZRi};RPxuwH',
    },
  ],
}

const SEED_ENTRIES: BuildEntry[] = [
  {
    id: 'entry-001',
    build_id: 'build-001',
    title: 'Sourcing the donor bike',
    body: "Found a 2019 Specialized Allez with a bent derailleur hanger and scuffed paint on Craigslist for $180. The frame is completely straight — checked with a digital level. Everything else is fair game to upgrade. This is going to be a full Shimano 105 R7000 build with a custom paint job.",
    entry_date: '2024-01-15',
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-15T10:00:00Z',
  },
  {
    id: 'entry-002',
    build_id: 'build-001',
    title: 'Stripping and groupset spec',
    body: "Stripped the bike completely. The original Claris groupset is going on eBay — probably get $60 back. Ordered Shimano 105 R7000 2x11, Ultegra BR-R8000 brakes (the stopping power difference is massive), and a matching stem and bars from Deda. Wheels are staying — DT Swiss R470 laced to Novatec hubs. They're fine.",
    entry_date: '2024-01-22',
    created_at: '2024-01-22T14:00:00Z',
    updated_at: '2024-01-22T14:00:00Z',
  },
  {
    id: 'entry-003',
    build_id: 'build-001',
    title: 'Paint and final assembly',
    body: "Dropped the frame at a local powder coater. Went with RAL 6005 Moss Green with a matte clear coat. Took 2 weeks. Assembly took a Saturday afternoon — the 105 groupset is a dream to work with. Finished with Lizard Skins DSP 2.5mm bar tape in black. Total build cost including the frame came in at $820.",
    entry_date: '2024-02-18',
    created_at: '2024-02-18T16:00:00Z',
    updated_at: '2024-02-18T16:00:00Z',
  },
]

const SEED_ENTRIES_BUILD_002: BuildEntry[] = [
  {
    id: 'entry-004',
    build_id: 'build-002',
    title: 'The find: 1987 Bianchi Trofeo',
    body: "Picked this up at an estate sale for $40. Full Campagnolo Chorus groupset, original paint, 56cm frame. The chrome lugs are in great shape — just surface rust. This is going to be a full restoration, keeping everything period-correct where possible.",
    entry_date: '2024-02-01',
    created_at: '2024-02-01T09:00:00Z',
    updated_at: '2024-02-01T09:00:00Z',
  },
  {
    id: 'entry-005',
    build_id: 'build-002',
    title: 'Assessing the Campy groupset',
    body: "The Chorus shifters are stiff but functional. Rear derailleur moves freely. Front derailleur has a bent cage — will need to source a replacement. The crankset is the crown jewel: Chorus 52/42 with the gorgeous cutouts. Decided to rebuild with modern cables but keep every original component.",
    entry_date: '2024-02-10',
    created_at: '2024-02-10T11:00:00Z',
    updated_at: '2024-02-10T11:00:00Z',
  },
]

export const SEED_BUILDS: Build[] = [
  {
    id: 'build-001',
    tenant_id: 'seed-bikes-001',
    user_id: 'seed-user-001',
    title: 'Allez Budget Race Build',
    slug: 'allez-budget-race-build',
    description: 'Turning a beat-up Specialized Allez into a proper Shimano 105 race bike for under $1000 total.',
    category: 'bike',
    visibility: 'public',
    cover_image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200',
    status: 'complete',
    view_count: 342,
    entry_count: 3,
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-02-18T16:00:00Z',
    last_entry_at: '2024-02-18T16:00:00Z',
    author: {
      id: 'seed-user-001',
      email: 'alex@example.com',
      display_name: 'Alex Vance',
      avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=alex',
      bio: 'Road cyclist and weekend mechanic. 5000km/yr. Obsessed with value builds.',
      strava_connected: false,
      strava_athlete_id: null,
      account_type: 'owner' as const,
      parent_tenant_id: null,
      created_at: '2024-01-01T00:00:00Z',
    },
    tags: [
      { id: 't1', build_id: 'build-001', tag: 'road' },
      { id: 't2', build_id: 'build-001', tag: 'shimano-105' },
      { id: 't3', build_id: 'build-001', tag: 'budget' },
    ],
  },
  {
    id: 'build-002',
    tenant_id: 'seed-bikes-001',
    user_id: 'seed-user-002',
    title: '1987 Bianchi Trofeo Restoration',
    slug: '1987-bianchi-trofeo-restoration',
    description: 'Full period-correct restoration of a classic Italian steel road bike with original Campagnolo Chorus groupset.',
    category: 'bike',
    visibility: 'public',
    cover_image_url: 'https://images.unsplash.com/photo-1593764592116-bfb2a97c642a?w=1200',
    status: 'active',
    view_count: 891,
    entry_count: 2,
    created_at: '2024-02-01T09:00:00Z',
    updated_at: '2024-02-10T11:00:00Z',
    last_entry_at: '2024-02-10T11:00:00Z',
    author: {
      id: 'seed-user-002',
      email: 'morgan@example.com',
      display_name: 'Morgan Dale',
      avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=morgan',
      bio: 'Vintage bike collector. Campagnolo everything.',
      strava_connected: false,
      strava_athlete_id: null,
      account_type: 'owner' as const,
      parent_tenant_id: null,
      created_at: '2024-01-10T00:00:00Z',
    },
    tags: [
      { id: 't4', build_id: 'build-002', tag: 'vintage' },
      { id: 't5', build_id: 'build-002', tag: 'steel' },
      { id: 't6', build_id: 'build-002', tag: 'campagnolo' },
      { id: 't7', build_id: 'build-002', tag: 'restoration' },
    ],
  },
  {
    id: 'build-003',
    tenant_id: 'seed-bikes-001',
    user_id: 'seed-user-003',
    title: 'Gravel Monster: Steel 1x Build',
    slug: 'gravel-monster-steel-1x',
    description: 'Custom Genesis Croix de Fer frame built up with SRAM Rival AXS 1x and Hunt gravel wheels. For the long stuff.',
    category: 'bike',
    visibility: 'public',
    cover_image_url: 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=1200',
    status: 'active',
    view_count: 215,
    entry_count: 1,
    created_at: '2024-03-01T09:00:00Z',
    updated_at: '2024-03-01T09:00:00Z',
    last_entry_at: '2024-03-01T09:00:00Z',
    author: {
      id: 'seed-user-003',
      email: 'sam@example.com',
      display_name: 'Sam Rivers',
      avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sam',
      bio: 'Gravel and bikepacking. Usually lost somewhere.',
      strava_connected: false,
      strava_athlete_id: null,
      account_type: 'owner' as const,
      parent_tenant_id: null,
      created_at: '2024-01-15T00:00:00Z',
    },
    tags: [
      { id: 't8', build_id: 'build-003', tag: 'gravel' },
      { id: 't9', build_id: 'build-003', tag: 'steel' },
      { id: 't10', build_id: 'build-003', tag: 'sram-axs' },
      { id: 't11', build_id: 'build-003', tag: '1x' },
    ],
  },
]

// ---------------------------------------------------------------------------
// Query functions (mock → swap for Supabase later)
// ---------------------------------------------------------------------------

export async function getBuildsForTenant(
  tenantId: string,
  options: { category?: BuildCategory; tag?: string; limit?: number; offset?: number } = {}
): Promise<Build[]> {
  let builds = SEED_BUILDS.filter(
    (b) => b.tenant_id === tenantId && b.visibility === 'public'
  )
  if (options.category) builds = builds.filter((b) => b.category === options.category)
  if (options.tag) builds = builds.filter((b) => b.tags?.some((t) => t.tag === options.tag))
  const offset = options.offset ?? 0
  const limit = options.limit ?? 20
  return builds.slice(offset, offset + limit)
}

export async function getBuild(buildId: string): Promise<Build | null> {
  return SEED_BUILDS.find((b) => b.id === buildId) ?? null
}

export async function getBuildBySlug(tenantId: string, slug: string): Promise<Build | null> {
  return SEED_BUILDS.find((b) => b.tenant_id === tenantId && b.slug === slug) ?? null
}

export async function getEntriesForBuild(buildId: string): Promise<BuildEntry[]> {
  const map: Record<string, BuildEntry[]> = {
    'build-001': SEED_ENTRIES,
    'build-002': SEED_ENTRIES_BUILD_002,
  }
  const entries = map[buildId] ?? []
  return entries.map((e) => ({ ...e, photos: SEED_PHOTOS[e.id] ?? [] }))
}

export async function getBuildsForUser(userId: string): Promise<Build[]> {
  return SEED_BUILDS.filter((b) => b.user_id === userId && b.visibility === 'public')
}

export async function createBuild(data: {
  tenant_id: string
  user_id: string
  title: string
  description: string | null
  category: BuildCategory
  visibility: BuildVisibility
}): Promise<Build> {
  const supabase = createClient()
  const slug = slugify(data.title) + '-' + Date.now().toString(36)

  const { data: build, error } = await supabase
    .from('builds')
    .insert({ ...data, slug, status: 'active', view_count: 0, entry_count: 0 })
    .select('*, author:user_profiles(*)')
    .single()

  if (error) throw new Error(error.message)
  return build as Build
}
