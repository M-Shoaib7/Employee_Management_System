'use client';
import React, { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: number;
  prefix?: string;
  suffix?: string;
  change?: number;
  changeLabel?: string;
  icon: React.ElementType;
  iconColor?: string;
  iconBg?: string;
  gradient?: string;
  description?: string;
}

function useCountUp(target: number, duration = 1200) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const tick = () => {
      const elapsed = Date.now() - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [target, duration]);
  return count;
}

export function KpiCard({ title, value, prefix = '', suffix = '', change, changeLabel, icon: Icon, iconColor = 'text-indigo-400', iconBg = 'bg-indigo-500/15', gradient, description }: KpiCardProps) {
  const count = useCountUp(value);
  const isPositive = (change || 0) >= 0;

  return (
    <div className={cn(
      'relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-sm p-6',
      'hover:border-slate-700 transition-all duration-200 card-hover',
      'group'
    )}>
      {gradient && (
        <div className={cn('absolute inset-0 opacity-5 group-hover:opacity-10 transition-opacity', gradient)} />
      )}

      <div className="relative flex items-start justify-between mb-4">
        <div className={cn('h-11 w-11 rounded-xl flex items-center justify-center flex-shrink-0', iconBg)}>
          <Icon className={cn('h-5 w-5', iconColor)} />
        </div>
        {change !== undefined && (
          <div className={cn(
            'flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold',
            isPositive ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'
          )}>
            {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {Math.abs(change)}%
          </div>
        )}
      </div>

      <div className="relative">
        <p className="text-3xl font-bold text-slate-100 tabular-nums">
          {prefix}{count.toLocaleString()}{suffix}
        </p>
        <p className="text-sm text-slate-400 mt-1">{title}</p>
        {changeLabel && (
          <p className="text-xs text-slate-600 mt-1">{changeLabel}</p>
        )}
        {description && (
          <p className="text-xs text-slate-500 mt-2">{description}</p>
        )}
      </div>
    </div>
  );
}
