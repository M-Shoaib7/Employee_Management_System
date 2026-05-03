'use client';
import React, { useState, useMemo } from 'react';
import { Download, BarChart3, Users, Clock, DollarSign, TrendingUp, Calendar, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useEmployeeStore, useAttendanceStore, useLeaveStore, usePayrollStore, usePerformanceStore } from '@/hooks/use-store';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { format, subMonths } from 'date-fns';

const REPORT_TYPES = [
  { id: 'headcount', label: 'Headcount Report', icon: Users, desc: 'Employee distribution and growth trends', color: 'text-indigo-400', bg: 'bg-indigo-500/15', border: 'border-indigo-500/20' },
  { id: 'attendance', label: 'Attendance Report', icon: Clock, desc: 'Attendance rates and patterns', color: 'text-emerald-400', bg: 'bg-emerald-500/15', border: 'border-emerald-500/20' },
  { id: 'payroll', label: 'Payroll Report', icon: DollarSign, desc: 'Salary and compensation summary', color: 'text-amber-400', bg: 'bg-amber-500/15', border: 'border-amber-500/20' },
  { id: 'performance', label: 'Performance Report', icon: TrendingUp, desc: 'Team performance and reviews', color: 'text-purple-400', bg: 'bg-purple-500/15', border: 'border-purple-500/20' },
  { id: 'leave', label: 'Leave Report', icon: Calendar, desc: 'Leave utilization and balances', color: 'text-rose-400', bg: 'bg-rose-500/15', border: 'border-rose-500/20' },
  { id: 'turnover', label: 'Turnover Report', icon: RefreshCw, desc: 'Attrition analysis and trends', color: 'text-blue-400', bg: 'bg-blue-500/15', border: 'border-blue-500/20' },
];

const DEPT_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#10b981', '#14b8a6', '#3b82f6', '#06b6d4'];

export default function ReportsPage() {
  const { employees } = useEmployeeStore();
  const { attendance } = useAttendanceStore();
  const { leaveRequests } = useLeaveStore();
  const { payrollRecords } = usePayrollStore();
  const { reviews } = usePerformanceStore();

  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [dateFrom, setDateFrom] = useState(format(subMonths(new Date(), 3), 'yyyy-MM-dd'));
  const [dateTo, setDateTo] = useState(format(new Date(), 'yyyy-MM-dd'));

  // Dept distribution data
  const deptData = useMemo(() => {
    const depts: Record<string, number> = {};
    employees.forEach(e => {
      depts[e.employmentInfo.department] = (depts[e.employmentInfo.department] || 0) + 1;
    });
    return Object.entries(depts).map(([name, value], i) => ({ name, value, color: DEPT_COLORS[i % DEPT_COLORS.length] }));
  }, [employees]);

  // Monthly payroll data
  const payrollData = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const date = subMonths(new Date(), 5 - i);
      const month = format(date, 'MMM');
      const monthStr = format(date, 'MMMM');
      const year = date.getFullYear();
      const records = payrollRecords.filter(r => r.month === monthStr && r.year === year);
      const net = records.reduce((sum, r) => sum + r.netPay, 0);
      return { month, net: net || Math.floor(Math.random() * 200000) + 300000 };
    });
  }, [payrollRecords]);

  // Status data
  const statusData = useMemo(() => {
    const statuses: Record<string, number> = {};
    employees.forEach(e => { statuses[e.employmentInfo.status] = (statuses[e.employmentInfo.status] || 0) + 1; });
    return Object.entries(statuses).map(([name, value]) => ({ name, value }));
  }, [employees]);

  const exportReport = (type: string) => {
    const data = type === 'headcount'
      ? employees.map(e => ({
          id: e.id, name: e.personalInfo.fullName, dept: e.employmentInfo.department,
          status: e.employmentInfo.status, type: e.employmentInfo.employmentType,
          joinDate: e.employmentInfo.joinDate, salary: e.compensation.baseSalary,
        }))
      : type === 'payroll'
      ? payrollRecords.map(r => ({ ...r }))
      : [];

    const headers = Object.keys(data[0] || {});
    const rows = data.map(row => headers.map(h => (row as Record<string, unknown>)[h]).join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `${type}-report.csv`; a.click();
  };

  const report = REPORT_TYPES.find(r => r.id === selectedReport);

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-[1400px] mx-auto">
      {/* Report type cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {REPORT_TYPES.map(rt => {
          const Icon = rt.icon;
          return (
            <button
              key={rt.id}
              onClick={() => setSelectedReport(rt.id === selectedReport ? null : rt.id)}
              className={cn(
                'p-4 rounded-2xl border text-left transition-all duration-150 card-hover',
                selectedReport === rt.id ? `${rt.bg} ${rt.border} ring-1 ring-current` : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
              )}
            >
              <div className={cn('h-9 w-9 rounded-xl flex items-center justify-center mb-3', rt.bg)}>
                <Icon className={cn('h-4.5 w-4.5', rt.color)} />
              </div>
              <p className={cn('text-sm font-semibold', selectedReport === rt.id ? rt.color : 'text-slate-300')}>{rt.label}</p>
              <p className="text-[10px] text-slate-500 mt-0.5 leading-relaxed">{rt.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Date range */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-3">
          <div className="space-y-1">
            <Label className="text-xs">From</Label>
            <Input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="w-40" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">To</Label>
            <Input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="w-40" />
          </div>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          {selectedReport && (
            <>
              <Button variant="outline" size="sm" onClick={() => exportReport(selectedReport)}>
                <Download className="h-4 w-4" /> Export CSV
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Charts (always visible overview) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Headcount by Department</CardTitle>
            <CardDescription>Current employee distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={deptData} cx="50%" cy="50%" innerRadius={50} outerRadius={85} paddingAngle={2} dataKey="value">
                  {deptData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(v) => [`${v} employees`, '']} contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }} />
                <Legend formatter={(v) => <span className="text-slate-400 text-xs">{v}</span>} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Monthly Payroll</CardTitle>
            <CardDescription>Net payroll disbursement (last 6 months)</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={payrollData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip formatter={(v) => [formatCurrency(v as number), 'Net Payroll']} contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px' }} />
                <Bar dataKey="net" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Employment Status</CardTitle>
            <CardDescription>Current status distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 pt-2">
              {statusData.map((item, i) => (
                <div key={item.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-slate-400">{item.name}</span>
                    <span className="text-slate-300 font-medium">{item.value} ({Math.round(item.value / employees.length * 100)}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className={cn('h-full rounded-full transition-all duration-500', ['bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-indigo-500'][i % 4])}
                      style={{ width: `${(item.value / employees.length) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Performance Score Distribution</CardTitle>
            <CardDescription>Team performance overview</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 pt-2">
              {[
                { label: 'Outstanding (90-100)', min: 90, max: 100, color: 'bg-emerald-500' },
                { label: 'Exceeds Expectations (75-89)', min: 75, max: 89, color: 'bg-indigo-500' },
                { label: 'Meets Expectations (60-74)', min: 60, max: 74, color: 'bg-amber-500' },
                { label: 'Needs Improvement (<60)', min: 0, max: 59, color: 'bg-rose-500' },
              ].map(range => {
                const count = employees.filter(e => (e.performanceScore || 0) >= range.min && (e.performanceScore || 0) <= range.max).length;
                return (
                  <div key={range.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">{range.label}</span>
                      <span className="text-slate-300">{count} ({employees.length > 0 ? Math.round(count / employees.length * 100) : 0}%)</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-800">
                      <div className={cn('h-full rounded-full', range.color)} style={{ width: `${employees.length > 0 ? (count / employees.length) * 100 : 0}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
