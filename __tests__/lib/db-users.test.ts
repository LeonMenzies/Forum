import {
  getUserByDisplayName,
  getUserById,
  SEED_USERS,
} from '@/lib/db/users'

describe('getUserByDisplayName', () => {
  it('returns the correct user by display name', async () => {
    const user = await getUserByDisplayName('Alex Vance')
    expect(user).not.toBeNull()
    expect(user?.id).toBe('seed-user-001')
    expect(user?.email).toBe('alex@example.com')
  })

  it('returns null for an unknown display name', async () => {
    const user = await getUserByDisplayName('Nobody Here')
    expect(user).toBeNull()
  })

  it('is case-sensitive', async () => {
    const user = await getUserByDisplayName('alex vance')
    expect(user).toBeNull()
  })
})

describe('getUserById', () => {
  it('returns the correct user by id', async () => {
    const user = await getUserById('seed-user-002')
    expect(user?.display_name).toBe('Morgan Dale')
  })

  it('returns null for an unknown id', async () => {
    const user = await getUserById('ghost')
    expect(user).toBeNull()
  })
})

describe('SEED_USERS shape', () => {
  it('every user has required fields', () => {
    SEED_USERS.forEach((u) => {
      expect(u.id).toBeTruthy()
      expect(u.email).toMatch(/@/)
      expect(['owner', 'viewer']).toContain(u.account_type)
    })
  })

  it('no seed user has a parent_tenant_id', () => {
    SEED_USERS.forEach((u) => {
      expect(u.parent_tenant_id).toBeNull()
    })
  })
})
