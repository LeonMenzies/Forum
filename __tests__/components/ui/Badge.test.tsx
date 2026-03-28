import React from 'react'
import { render, screen } from '@testing-library/react'
import { Badge } from '@/components/ui/Badge'

describe('Badge', () => {
  it('renders children', () => {
    render(<Badge>Road</Badge>)
    expect(screen.getByText('Road')).toBeInTheDocument()
  })

  it('applies the default variant class', () => {
    const { container } = render(<Badge>Tag</Badge>)
    const span = container.firstChild as HTMLElement
    expect(span.className).toContain('bg-zinc-800')
    expect(span.className).toContain('text-zinc-200')
  })

  it('applies the green variant class', () => {
    const { container } = render(<Badge variant="green">Complete</Badge>)
    const span = container.firstChild as HTMLElement
    expect(span.className).toContain('bg-green-900')
    expect(span.className).toContain('text-green-300')
  })

  it('applies the amber variant class', () => {
    const { container } = render(<Badge variant="amber">In Progress</Badge>)
    const span = container.firstChild as HTMLElement
    expect(span.className).toContain('bg-amber-900')
  })

  it('applies the red variant class', () => {
    const { container } = render(<Badge variant="red">Abandoned</Badge>)
    const span = container.firstChild as HTMLElement
    expect(span.className).toContain('bg-red-900')
  })

  it('applies the outline variant class', () => {
    const { container } = render(<Badge variant="outline">#gravel</Badge>)
    const span = container.firstChild as HTMLElement
    expect(span.className).toContain('border-zinc-700')
  })

  it('forwards extra className', () => {
    const { container } = render(<Badge className="mt-2">X</Badge>)
    const span = container.firstChild as HTMLElement
    expect(span.className).toContain('mt-2')
  })

  it('renders as a span', () => {
    const { container } = render(<Badge>X</Badge>)
    expect(container.firstChild?.nodeName).toBe('SPAN')
  })
})
