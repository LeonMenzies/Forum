import { cn, slugify, formatDate, formatRelativeDate } from '@/lib/utils'

describe('cn', () => {
  it('merges class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar')
  })

  it('handles conditional classes', () => {
    expect(cn('base', false && 'hidden', 'visible')).toBe('base visible')
  })

  it('deduplicates conflicting tailwind classes', () => {
    expect(cn('px-4', 'px-6')).toBe('px-6')
  })

  it('handles undefined and null gracefully', () => {
    expect(cn(undefined, null as unknown as string, 'active')).toBe('active')
  })
})

describe('slugify', () => {
  it('lowercases and replaces spaces with hyphens', () => {
    expect(slugify('Hello World')).toBe('hello-world')
  })

  it('strips special characters', () => {
    expect(slugify('My Build! #1')).toBe('my-build-1')
  })

  it('trims leading and trailing hyphens', () => {
    expect(slugify('  -cool build-  ')).toBe('cool-build')
  })

  it('collapses multiple spaces and hyphens', () => {
    expect(slugify('foo   ---   bar')).toBe('foo-bar')
  })

  it('handles empty string', () => {
    expect(slugify('')).toBe('')
  })

  it('handles already-slugified input', () => {
    expect(slugify('my-build')).toBe('my-build')
  })
})

describe('formatDate', () => {
  it('formats a date string in long US format', () => {
    expect(formatDate('2024-01-15')).toBe('January 15, 2024')
  })

  it('formats a full ISO timestamp', () => {
    expect(formatDate('2024-02-18T16:00:00Z')).toMatch(/February 1[78], 2024/)
  })
})

describe('formatRelativeDate', () => {
  function daysAgo(n: number): string {
    const d = new Date()
    d.setDate(d.getDate() - n)
    return d.toISOString()
  }

  it('returns "Today" for today', () => {
    expect(formatRelativeDate(new Date().toISOString())).toBe('Today')
  })

  it('returns "Yesterday" for 1 day ago', () => {
    expect(formatRelativeDate(daysAgo(1))).toBe('Yesterday')
  })

  it('returns days ago for 2-6 days', () => {
    expect(formatRelativeDate(daysAgo(5))).toBe('5 days ago')
  })

  it('returns weeks ago for 7-29 days', () => {
    expect(formatRelativeDate(daysAgo(14))).toBe('2 weeks ago')
  })

  it('returns months ago for 30-364 days', () => {
    expect(formatRelativeDate(daysAgo(60))).toBe('2 months ago')
  })

  it('returns years ago for 365+ days', () => {
    expect(formatRelativeDate(daysAgo(730))).toBe('2 years ago')
  })
})
