import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
        secondary: 'border-transparent bg-slate-800 text-slate-300',
        buy: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]',
        sell: 'border-red-500/30 bg-red-500/15 text-red-400 shadow-[0_0_10px_rgba(239,68,68,0.2)]',
        hold: 'border-amber-500/30 bg-amber-500/15 text-amber-400 shadow-[0_0_10px_rgba(245,158,11,0.2)]',
        bullish: 'border-emerald-500/30 bg-emerald-500/15 text-emerald-400',
        bearish: 'border-red-500/30 bg-red-500/15 text-red-400',
        neutral: 'border-slate-500/30 bg-slate-500/15 text-slate-400',
        cautious: 'border-amber-500/30 bg-amber-500/15 text-amber-400',
        live: 'border-emerald-500/40 bg-emerald-500/20 text-emerald-300',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
