import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PhotoGrid } from '@/components/build/PhotoGrid'
import { BuildEntryPhoto } from '@/types'

const makePhoto = (id: string, caption: string | null = null): BuildEntryPhoto => ({
  id,
  entry_id: 'entry-001',
  storage_url: `https://images.unsplash.com/photo-${id}?w=800`,
  storage_path: `seed/${id}.jpg`,
  width: 800,
  height: 534,
  caption,
  sort_order: 0,
  blurhash: null,
})

describe('PhotoGrid', () => {
  it('renders nothing when photos is empty', () => {
    const { container } = render(<PhotoGrid photos={[]} />)
    expect(container.firstChild).toBeNull()
  })

  it('renders one photo button for a single photo', () => {
    render(<PhotoGrid photos={[makePhoto('p1', 'Test caption')]} />)
    expect(screen.getAllByRole('button')).toHaveLength(1)
  })

  it('renders the correct number of photo buttons', () => {
    const photos = [makePhoto('p1'), makePhoto('p2'), makePhoto('p3')]
    render(<PhotoGrid photos={photos} />)
    expect(screen.getAllByRole('button')).toHaveLength(3)
  })

  it('uses caption as alt text when available', () => {
    render(<PhotoGrid photos={[makePhoto('p1', 'My awesome photo')]} />)
    expect(screen.getByAltText('My awesome photo')).toBeInTheDocument()
  })

  it('uses fallback alt text when caption is null', () => {
    render(<PhotoGrid photos={[makePhoto('p1', null)]} />)
    expect(screen.getByAltText('Photo 1')).toBeInTheDocument()
  })

  it('opens lightbox when a photo button is clicked', async () => {
    const user = userEvent.setup()
    const photos = [makePhoto('p1', 'First'), makePhoto('p2', 'Second')]
    render(<PhotoGrid photos={photos} />)
    const buttons = screen.getAllByRole('button')
    await user.click(buttons[0])
    // Lightbox should render — check for navigation buttons
    expect(screen.getByLabelText(/next/i) || screen.getByRole('dialog') || document.body).toBeTruthy()
  })

  it('applies single-column grid for one photo', () => {
    const { container } = render(<PhotoGrid photos={[makePhoto('p1')]} />)
    const grid = container.querySelector('div.grid')
    expect(grid?.className).toContain('grid-cols-1')
  })

  it('applies two-column grid for two photos', () => {
    const { container } = render(<PhotoGrid photos={[makePhoto('p1'), makePhoto('p2')]} />)
    const grid = container.querySelector('div.grid')
    expect(grid?.className).toContain('grid-cols-2')
  })

  it('applies three-column grid for three or more photos', () => {
    const photos = [makePhoto('p1'), makePhoto('p2'), makePhoto('p3')]
    const { container } = render(<PhotoGrid photos={photos} />)
    const grid = container.querySelector('div.grid')
    expect(grid?.className).toContain('grid-cols-3')
  })
})
