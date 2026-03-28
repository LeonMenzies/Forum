import {
  getBuildsForTenant,
  getBuild,
  getBuildBySlug,
  getEntriesForBuild,
  getBuildsForUser,
  SEED_BUILDS,
} from '@/lib/db/builds'

describe('getBuildsForTenant', () => {
  const TENANT_ID = 'seed-bikes-001'

  it('returns all public builds for a known tenant', async () => {
    const builds = await getBuildsForTenant(TENANT_ID)
    expect(builds.length).toBeGreaterThan(0)
    builds.forEach((b) => {
      expect(b.tenant_id).toBe(TENANT_ID)
      expect(b.visibility).toBe('public')
    })
  })

  it('returns empty array for unknown tenant', async () => {
    const builds = await getBuildsForTenant('unknown-tenant')
    expect(builds).toEqual([])
  })

  it('filters by category', async () => {
    const builds = await getBuildsForTenant(TENANT_ID, { category: 'bike' })
    builds.forEach((b) => expect(b.category).toBe('bike'))
  })

  it('filters by tag', async () => {
    const builds = await getBuildsForTenant(TENANT_ID, { tag: 'vintage' })
    builds.forEach((b) =>
      expect(b.tags?.some((t) => t.tag === 'vintage')).toBe(true)
    )
  })

  it('respects limit and offset', async () => {
    const page1 = await getBuildsForTenant(TENANT_ID, { limit: 1, offset: 0 })
    const page2 = await getBuildsForTenant(TENANT_ID, { limit: 1, offset: 1 })
    expect(page1).toHaveLength(1)
    expect(page2).toHaveLength(1)
    expect(page1[0].id).not.toBe(page2[0].id)
  })

  it('returns no more than limit items', async () => {
    const builds = await getBuildsForTenant(TENANT_ID, { limit: 2 })
    expect(builds.length).toBeLessThanOrEqual(2)
  })

  it('default limit is 20', async () => {
    const builds = await getBuildsForTenant(TENANT_ID)
    expect(builds.length).toBeLessThanOrEqual(20)
  })
})

describe('getBuild', () => {
  it('returns the build for a known id', async () => {
    const build = await getBuild('build-001')
    expect(build).not.toBeNull()
    expect(build?.id).toBe('build-001')
  })

  it('returns null for an unknown id', async () => {
    const build = await getBuild('does-not-exist')
    expect(build).toBeNull()
  })
})

describe('getBuildBySlug', () => {
  it('returns the build matching tenant + slug', async () => {
    const build = await getBuildBySlug('seed-bikes-001', 'allez-budget-race-build')
    expect(build?.id).toBe('build-001')
  })

  it('returns null for a wrong tenant', async () => {
    const build = await getBuildBySlug('other-tenant', 'allez-budget-race-build')
    expect(build).toBeNull()
  })

  it('returns null for an unknown slug', async () => {
    const build = await getBuildBySlug('seed-bikes-001', 'nonexistent-slug')
    expect(build).toBeNull()
  })
})

describe('getEntriesForBuild', () => {
  it('returns entries with photos for build-001', async () => {
    const entries = await getEntriesForBuild('build-001')
    expect(entries.length).toBeGreaterThan(0)
    entries.forEach((e) => expect(e.build_id).toBe('build-001'))
  })

  it('attaches photos to each entry', async () => {
    const entries = await getEntriesForBuild('build-001')
    const withPhotos = entries.filter((e) => e.photos && e.photos.length > 0)
    expect(withPhotos.length).toBeGreaterThan(0)
  })

  it('returns entries for build-002', async () => {
    const entries = await getEntriesForBuild('build-002')
    expect(entries.length).toBeGreaterThan(0)
  })

  it('returns empty array for unknown build', async () => {
    const entries = await getEntriesForBuild('unknown-build')
    expect(entries).toEqual([])
  })
})

describe('getBuildsForUser', () => {
  it('returns public builds for a known user', async () => {
    const builds = await getBuildsForUser('seed-user-001')
    expect(builds.length).toBeGreaterThan(0)
    builds.forEach((b) => {
      expect(b.user_id).toBe('seed-user-001')
      expect(b.visibility).toBe('public')
    })
  })

  it('returns empty array for unknown user', async () => {
    const builds = await getBuildsForUser('ghost-user')
    expect(builds).toEqual([])
  })
})

describe('SEED_BUILDS shape', () => {
  it('every build has required fields', () => {
    SEED_BUILDS.forEach((b) => {
      expect(b.id).toBeTruthy()
      expect(b.tenant_id).toBeTruthy()
      expect(b.user_id).toBeTruthy()
      expect(b.title).toBeTruthy()
      expect(b.slug).toBeTruthy()
      expect(['bike', 'car', 'moto', '3d_print', 'electronics', 'other']).toContain(b.category)
      expect(['public', 'private', 'unlisted']).toContain(b.visibility)
      expect(['active', 'complete', 'abandoned']).toContain(b.status)
    })
  })

  it('slugs match the title via slugify pattern', () => {
    SEED_BUILDS.forEach((b) => {
      expect(b.slug).toMatch(/^[a-z0-9-]+$/)
    })
  })
})
