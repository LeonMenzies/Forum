import React from 'react'
import { render, screen } from '@testing-library/react'
import { CommunityHeader } from '@/components/community/CommunityHeader'
import { SEED_TENANT } from '@/lib/db/tenants'
import type { User } from '@supabase/supabase-js'

// signOut is a server action — mock it so it doesn't break in jsdom
jest.mock('@/app/auth/actions', () => ({
  signOut: jest.fn(),
}))

const mockUser: User = {
  id: 'user-1',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'test@example.com',
  email_confirmed_at: '2024-01-01T00:00:00Z',
  phone: '',
  confirmed_at: '2024-01-01T00:00:00Z',
  last_sign_in_at: '2024-01-01T00:00:00Z',
  app_metadata: {},
  user_metadata: { display_name: 'Test User' },
  identities: [],
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
  is_anonymous: false,
}

describe('CommunityHeader', () => {
  it('renders the tenant name', () => {
    render(<CommunityHeader tenant={SEED_TENANT} user={null} />)
    expect(screen.getByText('Bikelog')).toBeInTheDocument()
  })

  it('renders a link to the community home', () => {
    render(<CommunityHeader tenant={SEED_TENANT} user={null} />)
    const links = screen.getAllByRole('link')
    const homeLinks = links.filter((l) => l.getAttribute('href') === '/c/bikes')
    expect(homeLinks.length).toBeGreaterThan(0)
  })

  it('renders "Sign in" link when user is null', () => {
    render(<CommunityHeader tenant={SEED_TENANT} user={null} />)
    expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument()
  })

  it('does not render "Sign in" when user is logged in', () => {
    render(<CommunityHeader tenant={SEED_TENANT} user={mockUser} />)
    expect(screen.queryByRole('link', { name: 'Sign in' })).toBeNull()
  })

  it('renders "+ New Build" link when user is logged in', () => {
    render(<CommunityHeader tenant={SEED_TENANT} user={mockUser} />)
    expect(screen.getByRole('link', { name: '+ New Build' })).toBeInTheDocument()
  })

  it('"+ New Build" links to the correct route', () => {
    render(<CommunityHeader tenant={SEED_TENANT} user={mockUser} />)
    const link = screen.getByRole('link', { name: '+ New Build' })
    expect(link).toHaveAttribute('href', '/c/bikes/build/new')
  })

  it('renders settings icon link when user is owner', () => {
    render(<CommunityHeader tenant={SEED_TENANT} user={mockUser} isOwner={true} />)
    const settingsLink = screen.getByRole('link', { name: 'Community settings' })
    expect(settingsLink).toHaveAttribute('href', '/c/bikes/settings')
  })

  it('does not render settings link when user is not owner', () => {
    render(<CommunityHeader tenant={SEED_TENANT} user={mockUser} isOwner={false} />)
    expect(screen.queryByRole('link', { name: 'Community settings' })).toBeNull()
  })

  it('renders the initial letter logo when no logo_url', () => {
    render(<CommunityHeader tenant={SEED_TENANT} user={null} />)
    // Tenant name is "Bikelog", initial is "B"
    expect(screen.getByText('B')).toBeInTheDocument()
  })

  it('renders an image logo when logo_url is set', () => {
    const tenantWithLogo = { ...SEED_TENANT, logo_url: 'https://example.com/logo.png' }
    render(<CommunityHeader tenant={tenantWithLogo} user={null} />)
    const img = screen.getByAltText('Bikelog')
    expect(img).toBeInTheDocument()
  })

  it('renders sign-out button with title when user is logged in', () => {
    render(<CommunityHeader tenant={SEED_TENANT} user={mockUser} />)
    // The sign-out button uses title="Sign out" (not aria-label)
    const btn = screen.getByTitle('Sign out')
    expect(btn).toBeInTheDocument()
  })

  it('renders "Builds" nav link', () => {
    render(<CommunityHeader tenant={SEED_TENANT} user={null} />)
    expect(screen.getByRole('link', { name: 'Builds' })).toBeInTheDocument()
  })
})
