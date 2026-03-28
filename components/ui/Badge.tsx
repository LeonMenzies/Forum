import { cn } from '@/lib/utils'

type BadgeVariant = 'default' | 'green' | 'amber' | 'red' | 'outline'

const variants: Record<BadgeVariant, string> = {
  default: 'bg-zinc-800 text-zinc-200',
  green: 'bg-green-900/60 text-green-300',
  amber: 'bg-amber-900/60 text-amber-300',
  red: 'bg-red-900/60 text-red-300',
  outline: 'border border-zinc-700 text-zinc-400',
}

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
  className?: string
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span className={cn('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium', variants[variant], className)}>
      {children}
    </span>
  )
}
