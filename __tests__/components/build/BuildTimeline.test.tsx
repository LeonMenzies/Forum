import React from 'react'
import { render, screen } from '@testing-library/react'
import { BuildTimeline } from '@/components/build/BuildTimeline'
import { BuildEntry } from '@/types'

const entries: BuildEntry[] = [
  {
    id: 'entry-001',
    build_id: 'build-001',
    title: 'Sourcing the donor bike',
    body: 'Found a Specialized Allez for $180.',
    entry_date: '2024-01-15',
    created_at: '2024-01-15T10:00:00Z',
    updated_at: '2024-01-15T10:00:00Z',
  },
  {
    id: 'entry-002',
    build_id: 'build-001',
    title: 'Stripping the frame',
    body: 'Stripped everything down.',
    entry_date: '2024-01-22',
    created_at: '2024-01-22T14:00:00Z',
    updated_at: '2024-01-22T14:00:00Z',
  },
]

describe('BuildTimeline', () => {
  it('renders all entry titles', () => {
    render(<BuildTimeline entries={entries} />)
    expect(screen.getByText('Sourcing the donor bike')).toBeInTheDocument()
    expect(screen.getByText('Stripping the frame')).toBeInTheDocument()
  })

  it('renders the empty state when no entries', () => {
    render(<BuildTimeline entries={[]} />)
    expect(screen.getByText('No updates yet.')).toBeInTheDocument()
    expect(screen.getByText('Check back soon.')).toBeInTheDocument()
  })

  it('renders entry bodies', () => {
    render(<BuildTimeline entries={entries} />)
    expect(screen.getByText(/Found a Specialized Allez/)).toBeInTheDocument()
  })

  it('renders formatted entry dates', () => {
    render(<BuildTimeline entries={entries.slice(0, 1)} />)
    expect(screen.getByText('January 15, 2024')).toBeInTheDocument()
  })
})
