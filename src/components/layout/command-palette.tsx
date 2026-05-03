'use client';
import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, LayoutDashboard, Users, Building2, Clock, Calendar, DollarSign, TrendingUp, Megaphone, BarChart3, Settings, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

const COMMANDS = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, group: 'Pages' },
  { label: 'Employees', href: '/employees', icon: Users, group: 'Pages' },
  { label: 'Add Employee', href: '/employees/new', icon: Users, group: 'Actions' },
  { label: 'Departments', href: '/departments', icon: Building2, group: 'Pages' },
  { label: 'Attendance', href: '/attendance', icon: Clock, group: 'Pages' },
  { label: 'Leave Management', href: '/leave', icon: Calendar, group: 'Pages' },
  { label: 'Payroll', href: '/payroll', icon: DollarSign, group: 'Pages' },
  { label: 'Performance', href: '/performance', icon: TrendingUp, group: 'Pages' },
  { label: 'Announcements', href: '/announcements', icon: Megaphone, group: 'Pages' },
  { label: 'Reports', href: '/reports', icon: BarChart3, group: 'Pages' },
  { label: 'Settings', href: '/settings', icon: Settings, group: 'Pages' },
];

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  employees?: Array<{ id: string; personalInfo: { fullName: string }; employmentInfo: { department: string } }>;
}

export function CommandPalette({ open, onClose, employees = [] }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const router = useRouter();

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (open) onClose();
      }
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [open, onClose]);

  if (!open) return null;

  const filteredCommands = COMMANDS.filter(c =>
    c.label.toLowerCase().includes(query.toLowerCase())
  );

  const filteredEmployees = employees.filter(e =>
    e.personalInfo.fullName.toLowerCase().includes(query.toLowerCase()) ||
    e.id.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 5);

  const handleSelect = (href: string) => {
    router.push(href);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[15vh]">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-xl mx-4 rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl overflow-hidden">
        {/* Search input */}
        <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-800">
          <Search className="h-4 w-4 text-slate-400 flex-shrink-0" />
          <input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search pages, employees, actions..."
            className="flex-1 bg-transparent text-slate-100 placeholder:text-slate-500 text-sm outline-none"
          />
          <kbd className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] font-mono text-slate-400">ESC</kbd>
        </div>

        {/* Results */}
        <div className="max-h-[420px] overflow-y-auto py-2">
          {filteredEmployees.length > 0 && query && (
            <div className="px-2 pb-2">
              <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Employees</p>
              {filteredEmployees.map(emp => (
                <button
                  key={emp.id}
                  onClick={() => handleSelect(`/employees/${emp.id}`)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800 text-left transition-colors group"
                >
                  <div className="h-7 w-7 rounded-lg bg-indigo-500/20 flex items-center justify-center flex-shrink-0">
                    <Users className="h-3.5 w-3.5 text-indigo-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-200 font-medium truncate">{emp.personalInfo.fullName}</p>
                    <p className="text-xs text-slate-500">{emp.id} · {emp.employmentInfo.department}</p>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-slate-600 group-hover:text-slate-400 transition-colors" />
                </button>
              ))}
            </div>
          )}

          {filteredCommands.length > 0 && (
            <div className="px-2">
              <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                {query ? 'Results' : 'Quick Navigation'}
              </p>
              {filteredCommands.slice(0, 8).map(cmd => {
                const Icon = cmd.icon;
                return (
                  <button
                    key={cmd.href}
                    onClick={() => handleSelect(cmd.href)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-800 text-left transition-colors group"
                  >
                    <div className="h-7 w-7 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0 group-hover:bg-indigo-500/20 transition-colors">
                      <Icon className="h-3.5 w-3.5 text-slate-400 group-hover:text-indigo-400 transition-colors" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-slate-200">{cmd.label}</p>
                      <p className="text-xs text-slate-500">{cmd.group}</p>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-slate-600 group-hover:text-slate-400 transition-colors" />
                  </button>
                );
              })}
            </div>
          )}

          {filteredCommands.length === 0 && filteredEmployees.length === 0 && (
            <div className="py-10 text-center text-slate-500 text-sm">
              No results for "{query}"
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
