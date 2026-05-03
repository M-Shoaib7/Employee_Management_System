import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, parseISO } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'MMM dd, yyyy');
  } catch {
    return dateStr;
  }
}

export function formatRelativeTime(dateStr: string): string {
  try {
    return formatDistanceToNow(parseISO(dateStr), { addSuffix: true });
  } catch {
    return dateStr;
  }
}

export function generateId(prefix: string): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}`;
}

export function generateEmployeeId(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `EMP-${num}`;
}

export function generateWorkEmail(fullName: string, domain = 'empirehr.com'): string {
  const parts = fullName.toLowerCase().split(' ');
  const first = parts[0] || '';
  const last = parts[parts.length - 1] || '';
  return `${first}.${last}@${domain}`;
}

export function calculateProbationEndDate(joinDate: string): string {
  try {
    const date = parseISO(joinDate);
    date.setDate(date.getDate() + 90);
    return date.toISOString().split('T')[0];
  } catch {
    return joinDate;
  }
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function getAvatarColor(name: string): string {
  const colors = [
    'bg-indigo-500', 'bg-purple-500', 'bg-pink-500', 'bg-rose-500',
    'bg-orange-500', 'bg-amber-500', 'bg-yellow-500', 'bg-lime-500',
    'bg-green-500', 'bg-emerald-500', 'bg-teal-500', 'bg-cyan-500',
    'bg-sky-500', 'bg-blue-500', 'bg-violet-500', 'bg-fuchsia-500',
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'Active': return 'badge-active';
    case 'On Leave': return 'badge-leave';
    case 'Terminated': return 'badge-terminated';
    case 'Probation': return 'badge-probation';
    default: return 'badge-active';
  }
}

export function getDepartmentIcon(dept: string): string {
  const icons: Record<string, string> = {
    Engineering: '⚙️',
    Product: '📦',
    Design: '🎨',
    Marketing: '📣',
    Sales: '💼',
    HR: '👥',
    Finance: '💰',
    Operations: '🔧',
    Legal: '⚖️',
    'Customer Success': '🌟',
  };
  return icons[dept] || '🏢';
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength) + '...';
}

export function debounce<T extends (...args: unknown[]) => unknown>(fn: T, delay: number): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout>;
  return function (...args: Parameters<T>) {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), delay);
  };
}

export function getPerformanceLabel(score: number): string {
  if (score >= 90) return 'Outstanding';
  if (score >= 75) return 'Exceeds Expectations';
  if (score >= 60) return 'Meets Expectations';
  if (score >= 45) return 'Needs Improvement';
  return 'Unsatisfactory';
}

export function getPerformanceColor(score: number): string {
  if (score >= 90) return 'text-emerald-500';
  if (score >= 75) return 'text-green-500';
  if (score >= 60) return 'text-yellow-500';
  if (score >= 45) return 'text-orange-500';
  return 'text-rose-500';
}

export function numberWithCommas(x: number): string {
  return x.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}
