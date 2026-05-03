import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/30',
        secondary: 'bg-slate-500/15 text-slate-400 border border-slate-500/30',
        destructive: 'bg-rose-500/15 text-rose-400 border border-rose-500/30',
        success: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
        warning: 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
        outline: 'border border-slate-700 text-slate-300',
        active: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
        leave: 'bg-amber-500/15 text-amber-400 border border-amber-500/30',
        terminated: 'bg-rose-500/15 text-rose-400 border border-rose-500/30',
        probation: 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/30',
        'full-time': 'bg-blue-500/15 text-blue-400 border border-blue-500/30',
        'part-time': 'bg-purple-500/15 text-purple-400 border border-purple-500/30',
        contract: 'bg-orange-500/15 text-orange-400 border border-orange-500/30',
        intern: 'bg-pink-500/15 text-pink-400 border border-pink-500/30',
      },
    },
    defaultVariants: { variant: 'default' },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
