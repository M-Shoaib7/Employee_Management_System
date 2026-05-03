'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/auth-context';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  LayoutDashboard, Users, Building2, Clock, Calendar, DollarSign,
  TrendingUp, Megaphone, BarChart3, Settings, LogOut,
  ChevronLeft, ChevronRight, Zap
} from 'lucide-react';
import { getInitials } from '@/lib/utils';

const NAV_GROUPS = [
  {
    label: 'Overview',
    items: [
      { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    label: 'People',
    items: [
      { href: '/employees', label: 'Employees', icon: Users },
      { href: '/departments', label: 'Departments', icon: Building2 },
    ],
  },
  {
    label: 'Time & Attendance',
    items: [
      { href: '/attendance', label: 'Attendance', icon: Clock },
      { href: '/leave', label: 'Leave Management', icon: Calendar },
    ],
  },
  {
    label: 'Compensation',
    items: [
      { href: '/payroll', label: 'Payroll', icon: DollarSign },
    ],
  },
  {
    label: 'Growth',
    items: [
      { href: '/performance', label: 'Performance', icon: TrendingUp },
      { href: '/announcements', label: 'Announcements', icon: Megaphone },
    ],
  },
  {
    label: 'Analytics',
    items: [
      { href: '/reports', label: 'Reports', icon: BarChart3 },
    ],
  },
  {
    label: 'System',
    items: [
      { href: '/settings', label: 'Settings', icon: Settings },
    ],
  },
];

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside
      className={cn(
        'hidden md:flex flex-col h-screen sticky top-0 border-r border-slate-800 bg-slate-950/80 backdrop-blur-xl',
        'sidebar-transition overflow-hidden',
        collapsed ? 'w-[72px]' : 'w-[260px]'
      )}
    >
      {/* Logo */}
      <div className={cn('flex items-center h-16 px-4 border-b border-slate-800 flex-shrink-0', collapsed ? 'justify-center' : 'justify-between')}>
        {!collapsed && (
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Zap className="h-4.5 w-4.5 text-white" fill="white" />
            </div>
            <div>
              <span className="font-bold text-white text-base tracking-tight">EmpireHR</span>
              <span className="block text-[10px] text-slate-500 -mt-0.5">v2.0</span>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="h-8 w-8 rounded-xl bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Zap className="h-4 w-4 text-white" fill="white" />
          </div>
        )}
        {!collapsed && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setCollapsed(true)}
            className="text-slate-500 hover:text-slate-300"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Collapse toggle when collapsed */}
      {collapsed && (
        <div className="flex justify-center py-2 border-b border-slate-800">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setCollapsed(false)}
            className="text-slate-500 hover:text-slate-300"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-6">
        {NAV_GROUPS.map(group => (
          <div key={group.label}>
            {!collapsed && (
              <p className="px-3 mb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-600">
                {group.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map(item => {
                const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150',
                        isActive
                          ? 'bg-indigo-600/15 text-indigo-400 border border-indigo-500/20'
                          : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200',
                        collapsed && 'justify-center px-2'
                      )}
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon className={cn('flex-shrink-0', isActive ? 'text-indigo-400' : 'text-slate-500', collapsed ? 'h-5 w-5' : 'h-4.5 w-4.5')} />
                      {!collapsed && <span>{item.label}</span>}
                      {isActive && !collapsed && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-indigo-400" />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* User Profile */}
      <div className={cn('border-t border-slate-800 p-3 flex-shrink-0', collapsed ? 'flex flex-col items-center gap-2' : '')}>
        {!collapsed ? (
          <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-800/70 transition-colors cursor-pointer">
            <Avatar className="h-8 w-8 flex-shrink-0">
              <AvatarImage src={user?.avatar} />
              <AvatarFallback className="text-xs">{user ? getInitials(user.name) : 'AM'}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-200 truncate">{user?.name || 'Alex Morgan'}</p>
              <p className="text-xs text-slate-500 truncate">{user?.role || 'HR Administrator'}</p>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={logout}
              className="text-slate-500 hover:text-rose-400 flex-shrink-0"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <>
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">{user ? getInitials(user.name) : 'AM'}</AvatarFallback>
            </Avatar>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={logout}
              className="text-slate-500 hover:text-rose-400"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>
    </aside>
  );
}
