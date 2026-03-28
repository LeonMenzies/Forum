/**
 * @jest-environment node
 */
import { GET } from '@/app/auth/callback/route'
import { NextRequest } from 'next/server'

// Mock Supabase server client
jest.mock('@/lib/supabase/server', () => ({
  createClient: jest.fn(),
}))

import { createClient } from '@/lib/supabase/server'

const mockCreateClient = createClient as jest.Mock

function makeRequest(url: string) {
  return new NextRequest(url)
}

describe('GET /auth/callback', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('exchanges code for session and redirects to /dashboard by default', async () => {
    mockCreateClient.mockReturnValue({
      auth: {
        exchangeCodeForSession: jest.fn().mockResolvedValue({ error: null }),
      },
    })

    const req = makeRequest('http://localhost:3000/auth/callback?code=abc123')
    const res = await GET(req)

    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toBe('http://localhost:3000/dashboard')
  })

  it('redirects to the "next" param after successful exchange', async () => {
    mockCreateClient.mockReturnValue({
      auth: {
        exchangeCodeForSession: jest.fn().mockResolvedValue({ error: null }),
      },
    })

    const req = makeRequest('http://localhost:3000/auth/callback?code=abc123&next=%2Fc%2Fbikes')
    const res = await GET(req)

    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toBe('http://localhost:3000/c/bikes')
  })

  it('redirects to sign-in with error when code exchange fails', async () => {
    mockCreateClient.mockReturnValue({
      auth: {
        exchangeCodeForSession: jest.fn().mockResolvedValue({
          error: { message: 'Invalid code' },
        }),
      },
    })

    const req = makeRequest('http://localhost:3000/auth/callback?code=badcode')
    const res = await GET(req)

    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toContain('/auth/sign-in')
    expect(res.headers.get('location')).toContain('error=')
  })

  it('redirects to sign-in with error when no code is present', async () => {
    mockCreateClient.mockReturnValue({
      auth: {
        exchangeCodeForSession: jest.fn(),
      },
    })

    const req = makeRequest('http://localhost:3000/auth/callback')
    const res = await GET(req)

    expect(res.status).toBe(307)
    expect(res.headers.get('location')).toContain('/auth/sign-in')
    expect(res.headers.get('location')).toContain('error=')
  })
})
