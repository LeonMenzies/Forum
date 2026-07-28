import { Build, BuildEntry, BuildEntryPhoto, BuildCategory, BuildStatus, BuildVisibility } from '@/types'
import { loadDb, mutateDb, registerSeedLoader } from '@/lib/db/store'
import { SEED_USERS } from '@/lib/db/users'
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
  'entry-006': [
    {
      id: 'photo-009',
      entry_id: 'entry-006',
      storage_url: 'https://images.unsplash.com/photo-1571068316344-75bc76f77890?w=800',
      storage_path: 'seed/photo-009.jpg',
      width: 800,
      height: 534,
      caption: 'Croix de Fer frameset waiting for parts',
      sort_order: 0,
      blurhash: 'LHF~1G~q9FD%?bM{RjWB4nxuWBxu',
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

const SEED_ENTRIES_BUILD_003: BuildEntry[] = [
  {
    id: 'entry-006',
    build_id: 'build-003',
    title: 'Frameset and parts inbound',
    body: "Genesis Croix de Fer frameset arrived along with the SRAM Rival AXS 1x groupset and Hunt gravel wheels. Weighing everything before assembly starts — the plan is a do-everything gravel rig that can handle loaded bikepacking.",
    entry_date: '2024-03-01',
    created_at: '2024-03-01T09:00:00Z',
    updated_at: '2024-03-01T09:00:00Z',
  },
]

const SEED_ENTRIES_BUILD_004: BuildEntry[] = [
  {
    id: 'entry-401',
    build_id: 'build-004',
    title: 'The story so far',
    body: "I have always been into bikes, both riding them and building them. Grew up racing BMX and mountain biking in the southern half of New Zealand. Moved to Canada a couple of years ago and initially cruised around town on a fixie, but decided to join the lycra gang to enjoy more of the beauties of Vancouver and have thoroughly enjoyed it.\n\nHave had an urge for a while now to document my build, mostly because I like following other people's builds and seeing how they progress — would love to see what others are doing on here. Open to criticism/suggestions. Been following GC Performance for a few years now and he has definitely influenced some of the decisions on this build.\n\nI bought my 2022 Scott Speedster 10 in August 2024. Wasn't really sure what I was looking for, found it on Marketplace in almost new condition — mainly liked the look of it with the tan/brown wall tires and matching seat. Managed to get the price down a couple hundred dollars and the journey started.",
    entry_date: '2026-04-01',
    created_at: '2026-04-01T11:00:00Z',
    updated_at: '2026-04-01T11:00:00Z',
  },
  {
    id: 'entry-402',
    build_id: 'build-004',
    title: 'Pickup day and first ride',
    body: "Pickup day and first ride — was very happy with my purchase.\n\nObviously first order of business was slamming the stem. Didn't have a hacksaw (luckily, otherwise I would've cut everything off there and then) so the spacers stayed on for a while.",
    entry_date: '2026-04-01',
    created_at: '2026-04-01T11:16:00Z',
    updated_at: '2026-04-01T11:16:00Z',
  },
  {
    id: 'entry-403',
    build_id: 'build-004',
    title: 'First set of proper upgrades',
    body: "First set of proper upgrades was a 3D printed seat (Specialized replica) and some integrated handlebars (Syncros replica) from AliExpress. Safety wise probably not great, but price wise definitely great.\n\nUpgraded to some Continental Grand Prix 5000 All Season 35mm tires — had a friend running 35mm and was a big fan. Efficiency wise arguably not the best, but I like them so don't really care. The handlebar spacers not lining up with the head tube on the other hand I do care about, and have finally fixed that with my new handlebars. Was also dreaming of deeper wheels, so tried using AI to see what it would look like.",
    entry_date: '2026-04-01',
    created_at: '2026-04-01T11:49:00Z',
    updated_at: '2026-04-01T11:49:00Z',
  },
  {
    id: 'entry-404',
    build_id: 'build-004',
    title: 'Next investment: a 3D printer',
    body: "Next investment was actually a 3D printer — so worth the price if you like tinkering with stuff. Made some new mounts for my computer and a headlight for the winter/dark season. Played around with Blender to create something that worked, but the goal was to learn proper CAD at some point to create some better pieces. Also got my hands on some 38mm gravel tires (3mm above the frame clearance, but aluminium... so didn't feel too risky).\n\nJanuary surprised us with some nice weather so got back out on the bike (winter is ski season for me, so normally the bike hibernates, but this was a nice surprise). Still dreaming of those deep dish wheels, I played around in Photoshop to see what it would look like. Also spent some time making a sunglasses stand for the growing collection — V1 followed by V2 and recently completed V3, which includes a computer mount. Slowly figuring out how to use Autodesk Fusion 360.",
    entry_date: '2026-04-01',
    created_at: '2026-04-01T12:01:00Z',
    updated_at: '2026-04-01T12:01:00Z',
  },
  {
    id: 'entry-405',
    build_id: 'build-004',
    title: 'It finally happened: Winspace Hyper 50mm',
    body: "And it finally happened. Got my hands on a secondhand set of Winspace Hyper 50mm. Was thinking of going a little deeper, but I thought for my first carbon set I can't be too picky and the deal was too good to pass up on. The 19mm internal width definitely could be wider as well, but that leaves some room for improvements when I get my next set.",
    entry_date: '2026-04-01',
    created_at: '2026-04-01T12:18:00Z',
    updated_at: '2026-04-01T12:18:00Z',
  },
  {
    id: 'entry-406',
    build_id: 'build-004',
    title: 'The 3D printing journey continues',
    body: "The 3D printing journey continues. Played around with the idea of making a custom direct mount hanger and getting it CNC'd, but sold the Shimano groupset shortly after. Also tried to make the perfect rear light mount... good enough for now.",
    entry_date: '2026-04-01',
    created_at: '2026-04-01T12:32:00Z',
    updated_at: '2026-04-01T12:32:00Z',
  },
  {
    id: 'entry-407',
    build_id: 'build-004',
    title: 'SRAM time: Force E1 and a 1x dream',
    body: "Old groupset gone — stupidly I sold it before getting the full new groupset. Luckily the weather is still kind of cold here so I haven't missed out on much, and it makes way for the new setup. SRAM time: found an old Rival D1 with a 10-44 cassette and a chain (which I replaced with something newer) for $150 — too good to turn down. Have always dreamed of a 1x setup (shoutout to GC Performance — 1x all day). Splurged on the new Force E1 shifters and brakes; absolutely love the feel, the look, and those bonus buttons.\n\nThe new handlebars also arrived. Always been a fan of these and they fit the 1 1/4\" steerer tube, so it felt like it was meant to be. Unfortunately no spacers available for a Scott Speedster — fortunately that means another fun 3D printing project. A few iterations later I got something that fits pretty nicely. Will be getting my hands on some carbon fiber infused PETG and reprinting everything so it's a bit stronger, but for now this will work.",
    entry_date: '2026-04-01',
    created_at: '2026-04-01T12:59:00Z',
    updated_at: '2026-04-01T12:59:00Z',
  },
  {
    id: 'entry-408',
    build_id: 'build-004',
    title: 'Prepping for final assembly',
    body: "And that's everything for now. Going to get a tool to press in the new DUB bottom bracket tonight and hopefully pick up the new 1x crankset from the mailman on the way. Then it'll be time to finish the build and take it for a test ride — will post in here when that's done. Also mandatory toolbox pickup, got to keep the apartment workshop organized.",
    entry_date: '2026-04-01',
    created_at: '2026-04-01T13:10:00Z',
    updated_at: '2026-04-01T13:10:00Z',
  },
  {
    id: 'entry-409',
    build_id: 'build-004',
    title: 'Rainy evening assembly',
    body: "Got the crankset in the mail and spent a rainy evening putting everything together.",
    entry_date: '2026-04-06',
    created_at: '2026-04-06T21:22:00Z',
    updated_at: '2026-04-06T21:22:00Z',
  },
  {
    id: 'entry-410',
    build_id: 'build-004',
    title: 'Phase 1 complete',
    body: "Phase 1 is now complete — went for a first test ride and love it! First time using wireless shifting, definitely a fan.\n\nPhase 2 plans (always more to be done):\n• 3D print a computer mount that isn't as long and fits my Wahoo\n• 3D print a chain guide\n• Upgrade the seat and seatpost to carbon (some grams to lose there)\n• Get a lighter rear cassette and put the old one on my gravel wheels so I can still go off road this summer\n\nPhase 3:\n• Deeper, wider rims... because why not\n• A power meter somewhere — still deciding between pedals, SRAM spider, or the single crank SRAM Quarq\n• Get all 3D printed parts professionally printed for better quality",
    entry_date: '2026-04-07',
    created_at: '2026-04-07T10:24:00Z',
    updated_at: '2026-04-07T10:24:00Z',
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
  {
    id: 'build-004',
    tenant_id: 'seed-bikes-001',
    user_id: 'seed-user-lenny',
    title: 'Scott Speedster 10: Marketplace Special to Custom 1x',
    slug: 'scott-speedster-10-custom-1x',
    description: 'Secondhand 2022 Scott Speedster 10 off Marketplace, since touched everywhere — Winspace Hyper 50mm carbons, SRAM Force E1 1x, Continental GP5000 AS 35mm, and a growing pile of custom 3D printed parts designed in Fusion 360.',
    category: 'bike',
    visibility: 'public',
    cover_image_url: 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?w=1200',
    status: 'active',
    view_count: 127,
    entry_count: 10,
    created_at: '2024-08-10T10:00:00Z',
    updated_at: '2026-04-07T10:24:00Z',
    last_entry_at: '2026-04-07T10:24:00Z',
    author: {
      id: 'seed-user-lenny',
      email: 'lenny@example.com',
      display_name: 'Lenny',
      avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=lenny',
      bio: 'Grew up racing BMX and MTB in the South Island of NZ, now exploring Vancouver in lycra. Tinkerer first — if a part can be 3D printed, it will be.',
      strava_connected: false,
      strava_athlete_id: null,
      account_type: 'owner' as const,
      parent_tenant_id: null,
      created_at: '2024-08-01T00:00:00Z',
    },
    tags: [
      { id: 't12', build_id: 'build-004', tag: 'road' },
      { id: 't13', build_id: 'build-004', tag: 'sram-force' },
      { id: 't14', build_id: 'build-004', tag: '1x' },
      { id: 't15', build_id: 'build-004', tag: '3d-printed' },
      { id: 't16', build_id: 'build-004', tag: 'winspace' },
    ],
  },
]

// ---------------------------------------------------------------------------
// Store wiring — seeds are the initial dataset; edits persist to DATA_DIR/db.json
// ---------------------------------------------------------------------------

registerSeedLoader(() => {
  const entryMap: Record<string, BuildEntry[]> = {
    'build-001': SEED_ENTRIES,
    'build-002': SEED_ENTRIES_BUILD_002,
    'build-003': SEED_ENTRIES_BUILD_003,
    'build-004': SEED_ENTRIES_BUILD_004,
  }
  const entries: Record<string, BuildEntry[]> = {}
  for (const [buildId, list] of Object.entries(entryMap)) {
    entries[buildId] = list.map((e) => ({ ...e, photos: SEED_PHOTOS[e.id] ?? [] }))
  }
  return {
    builds: SEED_BUILDS.map((b) => ({ ...b })),
    entries,
  }
})

function sortEntries(entries: BuildEntry[]): BuildEntry[] {
  return [...entries].sort(
    (a, b) => a.entry_date.localeCompare(b.entry_date) || a.created_at.localeCompare(b.created_at)
  )
}

// ---------------------------------------------------------------------------
// Queries
// ---------------------------------------------------------------------------

export async function getBuildsForTenant(
  tenantId: string,
  options: { category?: BuildCategory; tag?: string; limit?: number; offset?: number } = {}
): Promise<Build[]> {
  let builds = loadDb().builds.filter(
    (b) => b.tenant_id === tenantId && b.visibility === 'public'
  )
  if (options.category) builds = builds.filter((b) => b.category === options.category)
  if (options.tag) builds = builds.filter((b) => b.tags?.some((t) => t.tag === options.tag))
  const offset = options.offset ?? 0
  const limit = options.limit ?? 20
  return builds.slice(offset, offset + limit)
}

export async function getBuild(buildId: string): Promise<Build | null> {
  return loadDb().builds.find((b) => b.id === buildId) ?? null
}

export async function getBuildBySlug(tenantId: string, slug: string): Promise<Build | null> {
  return loadDb().builds.find((b) => b.tenant_id === tenantId && b.slug === slug) ?? null
}

export async function getEntriesForBuild(buildId: string): Promise<BuildEntry[]> {
  return sortEntries(loadDb().entries[buildId] ?? [])
}

export async function getBuildsForUser(userId: string): Promise<Build[]> {
  return loadDb().builds.filter((b) => b.user_id === userId && b.visibility === 'public')
}

// ---------------------------------------------------------------------------
// Mutations
// ---------------------------------------------------------------------------

function findBuildOrThrow(db: { builds: Build[] }, buildId: string): Build {
  const build = db.builds.find((b) => b.id === buildId)
  if (!build) throw new Error('Build not found')
  return build
}

function syncEntryStats(db: { builds: Build[]; entries: Record<string, BuildEntry[]> }, buildId: string) {
  const build = findBuildOrThrow(db, buildId)
  const entries = db.entries[buildId] ?? []
  build.entry_count = entries.length
  build.last_entry_at = entries.length
    ? entries.reduce((max, e) => (e.created_at > max ? e.created_at : max), entries[0].created_at)
    : null
  build.updated_at = new Date().toISOString()
}

export async function createBuild(data: {
  tenant_id: string
  user_id: string
  title: string
  description: string | null
  category: BuildCategory
  visibility: BuildVisibility
}): Promise<Build> {
  const now = new Date().toISOString()
  const build: Build = {
    ...data,
    id: 'build-' + crypto.randomUUID(),
    slug: slugify(data.title) + '-' + Date.now().toString(36),
    cover_image_url: null,
    status: 'active',
    view_count: 0,
    entry_count: 0,
    created_at: now,
    updated_at: now,
    last_entry_at: null,
    author: SEED_USERS.find((u) => u.id === data.user_id),
    tags: [],
  }
  mutateDb((db) => {
    db.builds.push(build)
    db.entries[build.id] = []
  })
  return build
}

export async function updateBuild(
  buildId: string,
  data: { title?: string; description?: string | null; status?: BuildStatus; cover_image_url?: string | null }
): Promise<Build> {
  let updated: Build | null = null
  mutateDb((db) => {
    const build = findBuildOrThrow(db, buildId)
    Object.assign(build, data, { updated_at: new Date().toISOString() })
    updated = build
  })
  return updated!
}

export async function addEntry(
  buildId: string,
  data: { title: string; body: string | null; entry_date: string }
): Promise<BuildEntry> {
  const now = new Date().toISOString()
  const entry: BuildEntry = {
    id: 'entry-' + crypto.randomUUID(),
    build_id: buildId,
    ...data,
    created_at: now,
    updated_at: now,
    photos: [],
  }
  mutateDb((db) => {
    findBuildOrThrow(db, buildId)
    db.entries[buildId] = [...(db.entries[buildId] ?? []), entry]
    syncEntryStats(db, buildId)
  })
  return entry
}

export async function updateEntry(
  buildId: string,
  entryId: string,
  data: { title?: string; body?: string | null; entry_date?: string }
): Promise<BuildEntry> {
  let updated: BuildEntry | null = null
  mutateDb((db) => {
    const entry = (db.entries[buildId] ?? []).find((e) => e.id === entryId)
    if (!entry) throw new Error('Entry not found')
    Object.assign(entry, data, { updated_at: new Date().toISOString() })
    updated = entry
  })
  return updated!
}

export async function deleteEntry(buildId: string, entryId: string): Promise<void> {
  mutateDb((db) => {
    db.entries[buildId] = (db.entries[buildId] ?? []).filter((e) => e.id !== entryId)
    syncEntryStats(db, buildId)
  })
}

export async function addPhotosToEntry(
  buildId: string,
  entryId: string,
  photos: Omit<BuildEntryPhoto, 'id' | 'entry_id' | 'sort_order'>[]
): Promise<void> {
  mutateDb((db) => {
    const entry = (db.entries[buildId] ?? []).find((e) => e.id === entryId)
    if (!entry) throw new Error('Entry not found')
    const existing = entry.photos ?? []
    entry.photos = [
      ...existing,
      ...photos.map((p, i) => ({
        ...p,
        id: 'photo-' + crypto.randomUUID(),
        entry_id: entryId,
        sort_order: existing.length + i,
      })),
    ]
  })
}

export async function deletePhoto(buildId: string, entryId: string, photoId: string): Promise<BuildEntryPhoto | null> {
  let removed: BuildEntryPhoto | null = null
  mutateDb((db) => {
    const entry = (db.entries[buildId] ?? []).find((e) => e.id === entryId)
    if (!entry) throw new Error('Entry not found')
    removed = entry.photos?.find((p) => p.id === photoId) ?? null
    entry.photos = (entry.photos ?? []).filter((p) => p.id !== photoId)
  })
  return removed
}
