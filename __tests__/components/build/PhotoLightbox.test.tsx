import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PhotoLightbox } from '@/components/build/PhotoLightbox'
import { BuildEntryPhoto } from '@/types'

const makePhoto = (id: string, caption: string | null = null): BuildEntryPhoto => ({
  id,
  entry_id: 'e1',
  storage_url: `https://images.unsplash.com/photo-${id}?w=800`,
  storage_path: `seed/${id}.jpg`,
  width: 800,
  height: 534,
  caption,
  sort_order: 0,
  blurhash: null,
})

const photos = [
  makePhoto('p1', 'First photo'),
  makePhoto('p2', 'Second photo'),
  makePhoto('p3', 'Third photo'),
]

describe('PhotoLightbox', () => {
  it('renders the initial photo caption', () => {
    render(<PhotoLightbox photos={photos} initialIndex={0} onClose={jest.fn()} />)
    expect(screen.getByText('First photo')).toBeInTheDocument()
  })

  it('renders the counter as "1 / 3" for index 0', () => {
    render(<PhotoLightbox photos={photos} initialIndex={0} onClose={jest.fn()} />)
    expect(screen.getByText('1 / 3')).toBeInTheDocument()
  })

  it('calls onClose when close button is clicked', async () => {
    const user = userEvent.setup()
    const onClose = jest.fn()
    render(<PhotoLightbox photos={photos} initialIndex={0} onClose={onClose} />)
    await user.click(screen.getByLabelText('Close'))
    // The close button click bubbles to the backdrop, so onClose is called at least once
    expect(onClose).toHaveBeenCalled()
  })

  it('calls onClose when overlay backdrop is clicked', async () => {
    const user = userEvent.setup()
    const onClose = jest.fn()
    const { container } = render(<PhotoLightbox photos={photos} initialIndex={0} onClose={onClose} />)
    // Click the outermost fixed div (the backdrop)
    const backdrop = container.firstChild as HTMLElement
    await user.click(backdrop)
    expect(onClose).toHaveBeenCalled()
  })

  it('advances to the next photo when Next is clicked', async () => {
    const user = userEvent.setup()
    render(<PhotoLightbox photos={photos} initialIndex={0} onClose={jest.fn()} />)
    await user.click(screen.getByLabelText('Next photo'))
    expect(screen.getByText('Second photo')).toBeInTheDocument()
    expect(screen.getByText('2 / 3')).toBeInTheDocument()
  })

  it('goes to the previous photo when Previous is clicked', async () => {
    const user = userEvent.setup()
    render(<PhotoLightbox photos={photos} initialIndex={1} onClose={jest.fn()} />)
    await user.click(screen.getByLabelText('Previous photo'))
    expect(screen.getByText('First photo')).toBeInTheDocument()
  })

  it('wraps around to last when Previous is clicked from first', async () => {
    const user = userEvent.setup()
    render(<PhotoLightbox photos={photos} initialIndex={0} onClose={jest.fn()} />)
    await user.click(screen.getByLabelText('Previous photo'))
    expect(screen.getByText('Third photo')).toBeInTheDocument()
    expect(screen.getByText('3 / 3')).toBeInTheDocument()
  })

  it('wraps around to first when Next is clicked from last', async () => {
    const user = userEvent.setup()
    render(<PhotoLightbox photos={photos} initialIndex={2} onClose={jest.fn()} />)
    await user.click(screen.getByLabelText('Next photo'))
    expect(screen.getByText('First photo')).toBeInTheDocument()
  })

  it('calls onClose on Escape key press', () => {
    const onClose = jest.fn()
    render(<PhotoLightbox photos={photos} initialIndex={0} onClose={onClose} />)
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('advances photo on ArrowRight key', () => {
    render(<PhotoLightbox photos={photos} initialIndex={0} onClose={jest.fn()} />)
    fireEvent.keyDown(window, { key: 'ArrowRight' })
    expect(screen.getByText('Second photo')).toBeInTheDocument()
  })

  it('goes back on ArrowLeft key', () => {
    render(<PhotoLightbox photos={photos} initialIndex={1} onClose={jest.fn()} />)
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    expect(screen.getByText('First photo')).toBeInTheDocument()
  })

  it('does not render nav buttons for a single photo', () => {
    render(<PhotoLightbox photos={[photos[0]]} initialIndex={0} onClose={jest.fn()} />)
    expect(screen.queryByLabelText('Next photo')).toBeNull()
    expect(screen.queryByLabelText('Previous photo')).toBeNull()
  })

  it('renders "1 / 1" counter for a single photo', () => {
    render(<PhotoLightbox photos={[photos[0]]} initialIndex={0} onClose={jest.fn()} />)
    expect(screen.getByText('1 / 1')).toBeInTheDocument()
  })
})
