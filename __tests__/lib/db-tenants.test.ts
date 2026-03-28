import {
  getTenant,
  getTenantById,
  getAllTenants,
  SEED_TENANT,
} from '@/lib/db/tenants'

describe('getTenant', () => {
  it('returns the seed tenant for slug "bikes"', async () => {
    const tenant = await getTenant('bikes')
    expect(tenant).not.toBeNull()
    expect(tenant?.slug).toBe('bikes')
    expect(tenant?.id).toBe('seed-bikes-001')
  })

  it('returns null for an unknown slug', async () => {
    const tenant = await getTenant('unknown-community')
    expect(tenant).toBeNull()
  })
})

describe('getTenantById', () => {
  it('returns the seed tenant by its id', async () => {
    const tenant = await getTenantById('seed-bikes-001')
    expect(tenant?.id).toBe('seed-bikes-001')
  })

  it('returns null for an unknown id', async () => {
    const tenant = await getTenantById('does-not-exist')
    expect(tenant).toBeNull()
  })
})

describe('getAllTenants', () => {
  it('returns at least one tenant', async () => {
    const tenants = await getAllTenants()
    expect(tenants.length).toBeGreaterThan(0)
  })

  it('includes the seed tenant', async () => {
    const tenants = await getAllTenants()
    const ids = tenants.map((t) => t.id)
    expect(ids).toContain('seed-bikes-001')
  })
})

describe('SEED_TENANT shape', () => {
  it('has required string fields', () => {
    expect(SEED_TENANT.id).toBeTruthy()
    expect(SEED_TENANT.slug).toBeTruthy()
    expect(SEED_TENANT.name).toBeTruthy()
    expect(SEED_TENANT.primary_color).toMatch(/^#[0-9a-f]{6}$/i)
    expect(SEED_TENANT.secondary_color).toMatch(/^#[0-9a-f]{6}$/i)
  })

  it('has valid enum values', () => {
    expect(['paid', 'revenue_share']).toContain(SEED_TENANT.billing_model)
    expect(['public', 'invite_only']).toContain(SEED_TENANT.visibility)
    expect(['system', 'humanist', 'geometric', 'serif', 'mono']).toContain(SEED_TENANT.font_family)
    expect(['none', 'sm', 'md', 'lg', 'xl', 'full']).toContain(SEED_TENANT.border_radius)
  })

  it('enabled_sso is an array', () => {
    expect(Array.isArray(SEED_TENANT.enabled_sso)).toBe(true)
  })

  it('enabled_categories is an array', () => {
    expect(Array.isArray(SEED_TENANT.enabled_categories)).toBe(true)
  })
})
