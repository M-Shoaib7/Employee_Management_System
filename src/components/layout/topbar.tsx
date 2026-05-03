'use client';
import React, { useState } from 'react';
import { usePathname } from 'next/navigation';
import { Bell, Search, Sun, Moon, Command } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTheme } from 'next-themes';
import { cn } from '@/lib/utils';

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/employees': 'Employees',
  '/departments': 'Departments',
  '/attendance': 'Attendance',
  '/leave': 'Leave Management',
  '/payroll': 'Payroll',
  '/performance': 'Performance',
  '/announcements': 'Announcements',
  '/reports': 'Reports',
  '/settings': 'Settings',
};

interface TopbarProps {
  onOpenCommandPalette?: () => void;
}

export function Topbar({ onOpenCommandPalette }: TopbarProps) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [hasNotifications] = useState(true);

  const title = PAGE_TITLES[pathname] || PAGE_TITLES[Object.keys(PAGE_TITLES).find(k => pathname.startsWith(k)) || ''] || 'EmpireHR';

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-950/60 backdrop-blur-xl flex items-center justify-between px-4 md:px-6 flex-shrink-0 sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <h1 className="font-semibold text-slate-100 text-lg hidden md:block">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Search / Command Palette */}
        <button
          onClick={onOpenCommandPalette}
          className={cn(
            'hidden md:flex items-center gap-2 h-9 px-3 rounded-xl border border-slate-700 bg-slate-800/50',
            'text-sm text-slate-400 hover:text-slate-200 hover:border-slate-600 transition-colors',
            'w-[200px] lg:w-[260px]'
          )}
        >
          <Search className="h-3.5 w-3.5" />
          <span className="flex-1 text-left">Search...</span>
          <div className="flex items-center gap-0.5">
            <kbd className="rounded bg-slate-700 px-1.5 py-0.5 text-[10px] font-mono">⌘</kbd>
            <kbd className="rounded bg-slate-700 px-1.5 py-0.5 text-[10px] font-mono">K</kbd>
          </div>
        </button>

        {/* Mobile search */}
        <Button variant="ghost" size="icon-sm" className="md:hidden text-slate-400" onClick={onOpenCommandPalette}>
          <Search className="h-4.5 w-4.5" />
        </Button>

        {/* Theme toggle */}
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="text-slate-400 hover:text-slate-200"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        {/* Notifications */}
        <div className="relative">
          <Button variant="ghost" size="icon-sm" className="text-slate-400 hover:text-slate-200">
            <Bell className="h-4 w-4" />
          </Button>
          {hasNotifications && (
            <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-rose-500 border border-slate-950" />
          )}
        </div>
      </div>
    </header>
  );
}
