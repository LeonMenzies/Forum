import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BuildsBrowse } from '@/components/community/BuildsBrowse'
import { SEED_BUILDS } from '@/lib/db/builds'
import { BuildCategory } from '@/types'

const enabledCategories: BuildCategory[] = ['bike', 'other']

describe('BuildsBrowse', () => {
  it('renders all builds initially', () => {
    render(<BuildsBrowse builds={SEED_BUILDS} tenantSlug="bikes" enabledCategories={enabledCategories} />)
    expect(screen.getByText('Allez Budget Race Build')).toBeInTheDocument()
    expect(screen.getByText('1987 Bianchi Trofeo Restoration')).toBeInTheDocument()
    expect(screen.getByText('Gravel Monster: Steel 1x Build')).toBeInTheDocument()
  })

  it('shows "All" category button active by default', () => {
    render(<BuildsBrowse builds={SEED_BUILDS} tenantSlug="bikes" enabledCategories={enabledCategories} />)
    expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument()
  })

  it('only renders category buttons for enabledCategories + All', () => {
    render(<BuildsBrowse builds={SEED_BUILDS} tenantSlug="bikes" enabledCategories={enabledCategories} />)
    expect(screen.getByRole('button', { name: 'All' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Bikes' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Other' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Cars' })).toBeNull()
  })

  it('filters builds when a category button is clicked', async () => {
    const user = userEvent.setup()
    // All SEED_BUILDS are category 'bike'
    render(<BuildsBrowse builds={SEED_BUILDS} tenantSlug="bikes" enabledCategories={enabledCategories} />)
    await user.click(screen.getByRole('button', { name: 'Bikes' }))
    expect(screen.getByText('Allez Budget Race Build')).toBeInTheDocument()
  })

  it('shows empty state when no builds match the category filter', async () => {
    const user = userEvent.setup()
    render(<BuildsBrowse builds={SEED_BUILDS} tenantSlug="bikes" enabledCategories={enabledCategories} />)
    await user.click(screen.getByRole('button', { name: 'Other' }))
    expect(screen.getByText('No builds found for this filter.')).toBeInTheDocument()
  })

  it('renders tag filter buttons', () => {
    render(<BuildsBrowse builds={SEED_BUILDS} tenantSlug="bikes" enabledCategories={enabledCategories} />)
    expect(screen.getByRole('button', { name: '#vintage' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: '#road' })).toBeInTheDocument()
  })

  it('filters by tag when a tag button is clicked', async () => {
    const user = userEvent.setup()
    render(<BuildsBrowse builds={SEED_BUILDS} tenantSlug="bikes" enabledCategories={enabledCategories} />)
    await user.click(screen.getByRole('button', { name: '#vintage' }))
    expect(screen.getByText('1987 Bianchi Trofeo Restoration')).toBeInTheDocument()
    expect(screen.queryByText('Allez Budget Race Build')).toBeNull()
  })

  it('toggles tag filter off when the same tag is clicked again', async () => {
    const user = userEvent.setup()
    render(<BuildsBrowse builds={SEED_BUILDS} tenantSlug="bikes" enabledCategories={enabledCategories} />)
    await user.click(screen.getByRole('button', { name: '#vintage' }))
    await user.click(screen.getByRole('button', { name: '#vintage' }))
    // After toggle off, all builds are visible again
    expect(screen.getByText('Allez Budget Race Build')).toBeInTheDocument()
    expect(screen.getByText('1987 Bianchi Trofeo Restoration')).toBeInTheDocument()
  })

  it('shows empty state when no builds provided', () => {
    render(<BuildsBrowse builds={[]} tenantSlug="bikes" enabledCategories={enabledCategories} />)
    expect(screen.getByText('No builds found for this filter.')).toBeInTheDocument()
  })
})
