'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { LayoutDashboard, Users, Clock, DollarSign, MoreHorizontal } from 'lucide-react';

const MOBILE_NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/employees', label: 'Employees', icon: Users },
  { href: '/attendance', label: 'Attendance', icon: Clock },
  { href: '/payroll', label: 'Payroll', icon: DollarSign },
  { href: '/settings', label: 'More', icon: MoreHorizontal },
];

export function MobileNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-slate-800 bg-slate-950/95 backdrop-blur-xl">
      <div className="flex items-center justify-around h-16 px-2">
        {MOBILE_NAV.map(item => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex flex-col items-center gap-1 px-3 py-2 rounded-xl transition-all duration-150 min-w-0',
                isActive ? 'text-indigo-400' : 'text-slate-500 hover:text-slate-300'
              )}
            >
              <Icon className={cn('h-5 w-5', isActive && 'text-indigo-400')} />
              <span className="text-[10px] font-medium truncate">{item.label}</span>
              {isActive && <span className="absolute bottom-2 h-1 w-1 rounded-full bg-indigo-400" />}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
