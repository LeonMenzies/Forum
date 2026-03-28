/**
 * @jest-environment node
 *
 * Tests for middleware auth guard — protects /dashboard, /c/:tenant/build/new,
 * and /c/:tenant/settings/* routes.
 */
import { middleware, config } from '@/middleware'
import { NextRequest } from 'next/server'

// Mock @supabase/ssr so we control what getUser returns
jest.mock('@supabase/ssr', () => ({
  createServerClient: jest.fn(),
}))

import { createServerClient } from '@supabase/ssr'

const mockCreateServerClient = createServerClient as jest.Mock

function makeRequest(pathname: string) {
  return new NextRequest(`http://localhost:3000${pathname}`)
}

function mockSupabaseWithUser(user: object | null) {
  mockCreateServerClient.mockReturnValue({
    auth: {
      getUser: jest.fn().mockResolvedValue({ data: { user } }),
    },
  })
}

describe('middleware', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'http://supabase.local'
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'test-key'
  })

  it('allows authenticated users through to /dashboard', async () => {
    mockSupabaseWithUser({ id: 'user-1', email: 'a@b.com' })
    const req = makeRequest('/dashboard')
    const res = await middleware(req)
    expect(res.status).toBe(200)
  })

  it('redirects unauthenticated users from /dashboard to sign-in', async () => {
    mockSupabaseWithUser(null)
    const req = makeRequest('/dashboard')
    const res = await middleware(req)
    expect(res.status).toBe(307)
    const location = res.headers.get('location') ?? ''
    expect(location).toContain('/auth/sign-in')
    expect(location).toContain('next=%2Fdashboard')
  })

  it('redirects unauthenticated users from /c/bikes/build/new', async () => {
    mockSupabaseWithUser(null)
    const req = makeRequest('/c/bikes/build/new')
    const res = await middleware(req)
    expect(res.status).toBe(307)
    const location = res.headers.get('location') ?? ''
    expect(location).toContain('/auth/sign-in')
    expect(location).toContain(encodeURIComponent('/c/bikes/build/new'))
  })

  it('redirects unauthenticated users from /c/bikes/settings', async () => {
    mockSupabaseWithUser(null)
    const req = makeRequest('/c/bikes/settings')
    const res = await middleware(req)
    expect(res.status).toBe(307)
    const location = res.headers.get('location') ?? ''
    expect(location).toContain('/auth/sign-in')
  })

  it('allows authenticated users to /c/bikes/build/new', async () => {
    mockSupabaseWithUser({ id: 'user-1' })
    const req = makeRequest('/c/bikes/build/new')
    const res = await middleware(req)
    expect(res.status).toBe(200)
  })

  it('allows authenticated users to /c/bikes/settings', async () => {
    mockSupabaseWithUser({ id: 'user-1' })
    const req = makeRequest('/c/bikes/settings')
    const res = await middleware(req)
    expect(res.status).toBe(200)
  })

  it('preserves original pathname in the "next" query param', async () => {
    mockSupabaseWithUser(null)
    const req = makeRequest('/c/myapp/settings/advanced')
    const res = await middleware(req)
    const location = res.headers.get('location') ?? ''
    expect(location).toContain(encodeURIComponent('/c/myapp/settings/advanced'))
  })
})

describe('middleware config matcher', () => {
  it('includes /dashboard paths', () => {
    expect(config.matcher).toContain('/dashboard/:path*')
  })

  it('includes /c/:tenant/build/new', () => {
    expect(config.matcher).toContain('/c/:tenant/build/new')
  })

  it('includes /c/:tenant/settings', () => {
    const hasSetting = config.matcher.some((m: string) => m.includes('/c/:tenant/settings'))
    expect(hasSetting).toBe(true)
  })
})
