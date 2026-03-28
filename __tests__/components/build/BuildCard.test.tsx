import React from 'react'
import { render, screen } from '@testing-library/react'
import { BuildCard } from '@/components/build/BuildCard'
import { SEED_BUILDS } from '@/lib/db/builds'

const build = SEED_BUILDS[0] // Allez Budget Race Build — status: complete

describe('BuildCard', () => {
  it('renders the build title', () => {
    render(<BuildCard build={build} tenantSlug="bikes" />)
    expect(screen.getByText('Allez Budget Race Build')).toBeInTheDocument()
  })

  it('renders the author display name', () => {
    render(<BuildCard build={build} tenantSlug="bikes" />)
    expect(screen.getByText(/Alex Vance/)).toBeInTheDocument()
  })

  it('renders the entry count', () => {
    render(<BuildCard build={build} tenantSlug="bikes" />)
    expect(screen.getByText(/3 updates/)).toBeInTheDocument()
  })

  it('renders view count', () => {
    render(<BuildCard build={build} tenantSlug="bikes" />)
    expect(screen.getByText(/342/)).toBeInTheDocument()
  })

  it('renders status badge for complete build', () => {
    render(<BuildCard build={build} tenantSlug="bikes" />)
    expect(screen.getByText('Complete')).toBeInTheDocument()
  })

  it('renders status badge for active build', () => {
    render(<BuildCard build={SEED_BUILDS[1]} tenantSlug="bikes" />)
    expect(screen.getByText('In Progress')).toBeInTheDocument()
  })

  it('renders up to 3 tags', () => {
    render(<BuildCard build={build} tenantSlug="bikes" />)
    expect(screen.getByText('#road')).toBeInTheDocument()
    expect(screen.getByText('#shimano-105')).toBeInTheDocument()
    expect(screen.getByText('#budget')).toBeInTheDocument()
  })

  it('links to the correct href', () => {
    render(<BuildCard build={build} tenantSlug="bikes" />)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/c/bikes/build/build-001')
  })

  it('renders a placeholder when no cover image', () => {
    const buildNoCover = { ...build, cover_image_url: null }
    const { container } = render(<BuildCard build={buildNoCover} tenantSlug="bikes" />)
    const svg = container.querySelector('svg')
    expect(svg).toBeInTheDocument()
  })

  it('shows unknown author when author is absent', () => {
    const buildNoAuthor = { ...build, author: undefined }
    render(<BuildCard build={buildNoAuthor} tenantSlug="bikes" />)
    expect(screen.getByText(/Unknown/)).toBeInTheDocument()
  })

  it('shows singular "update" for 1 entry', () => {
    const singleEntry = { ...build, entry_count: 1 }
    render(<BuildCard build={singleEntry} tenantSlug="bikes" />)
    expect(screen.getByText('1 update')).toBeInTheDocument()
  })

  it('renders overflow tag count when more than 3 tags', () => {
    render(<BuildCard build={SEED_BUILDS[1]} tenantSlug="bikes" />)
    // SEED_BUILDS[1] has 4 tags — expect "+1" badge
    expect(screen.getByText('+1')).toBeInTheDocument()
  })
})
