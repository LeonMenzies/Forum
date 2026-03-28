import React from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '@/components/ui/Button'

describe('Button', () => {
  it('renders children', () => {
    render(<Button>Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument()
  })

  it('defaults to primary variant', () => {
    const { container } = render(<Button>Go</Button>)
    const btn = container.firstChild as HTMLElement
    expect(btn.className).toContain('text-white')
  })

  it('applies secondary variant', () => {
    const { container } = render(<Button variant="secondary">Cancel</Button>)
    const btn = container.firstChild as HTMLElement
    expect(btn.className).toContain('bg-zinc-800')
  })

  it('applies ghost variant', () => {
    const { container } = render(<Button variant="ghost">Ghost</Button>)
    const btn = container.firstChild as HTMLElement
    expect(btn.className).toContain('text-zinc-400')
  })

  it('applies danger variant', () => {
    const { container } = render(<Button variant="danger">Delete</Button>)
    const btn = container.firstChild as HTMLElement
    expect(btn.className).toContain('text-red-300')
  })

  it('applies sm size', () => {
    const { container } = render(<Button size="sm">Small</Button>)
    const btn = container.firstChild as HTMLElement
    expect(btn.className).toContain('text-sm')
    expect(btn.className).toContain('px-3')
  })

  it('applies lg size', () => {
    const { container } = render(<Button size="lg">Large</Button>)
    const btn = container.firstChild as HTMLElement
    expect(btn.className).toContain('text-base')
    expect(btn.className).toContain('px-6')
  })

  it('forwards extra className', () => {
    const { container } = render(<Button className="w-full">Full</Button>)
    const btn = container.firstChild as HTMLElement
    expect(btn.className).toContain('w-full')
  })

  it('calls onClick when clicked', async () => {
    const user = userEvent.setup()
    const onClick = jest.fn()
    render(<Button onClick={onClick}>Click me</Button>)
    await user.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('is disabled when disabled prop is set', async () => {
    const user = userEvent.setup()
    const onClick = jest.fn()
    render(<Button disabled onClick={onClick}>Disabled</Button>)
    const btn = screen.getByRole('button')
    expect(btn).toBeDisabled()
    await user.click(btn)
    expect(onClick).not.toHaveBeenCalled()
  })

  it('renders a <button> element', () => {
    const { container } = render(<Button>X</Button>)
    expect(container.firstChild?.nodeName).toBe('BUTTON')
  })
})
