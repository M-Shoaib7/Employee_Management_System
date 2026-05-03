'use client';
import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  Users, UserCheck, UserMinus, UserPlus, Building2, Star,
  TrendingUp, Clock, Plus, RefreshCw, Megaphone, DollarSign,
  ArrowRight, Activity, Calendar, Gift
} from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { KpiCard } from '@/components/dashboard/kpi-card';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useEmployeeStore, useAttendanceStore, useLeaveStore, usePayrollStore } from '@/hooks/use-store';
import { formatCurrency, formatRelativeTime, getInitials, formatDate } from '@/lib/utils';
import { format, subMonths, parseISO, isThisMonth, differenceInDays } from 'date-fns';

const DEPT_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#10b981', '#14b8a6', '#3b82f6', '#06b6d4'];

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{name: string; value: number; color: string}>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-3 shadow-2xl">
        <p className="text-xs text-slate-400 mb-2">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="text-sm font-semibold" style={{ color: p.color }}>
            {p.name}: {p.value.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function DashboardPage() {
  const { employees } = useEmployeeStore();
  const { attendance } = useAttendanceStore();
  const { leaveRequests } = useLeaveStore();
  const { payrollRecords } = usePayrollStore();

  const stats = useMemo(() => {
    const active = employees.filter(e => e.employmentInfo.status === 'Active').length;
    const onLeave = employees.filter(e => e.employmentInfo.status === 'On Leave').length;
    const newHires = employees.filter(e => isThisMonth(parseISO(e.employmentInfo.joinDate))).length;
    const departments = [...new Set(employees.map(e => e.employmentInfo.department))].length;
    const avgPerf = employees.length > 0
      ? Math.round(employees.reduce((acc, e) => acc + (e.performanceScore || 0), 0) / employees.length)
      : 0;
    const todayStr = format(new Date(), 'yyyy-MM-dd');
    const todayAttendance = attendance.filter(a => a.date === todayStr);
    const presentToday = todayAttendance.filter(a => a.status === 'Present' || a.status === 'Late').length;

    return { active, onLeave, newHires, departments, avgPerf, presentToday, total: employees.length };
  }, [employees, attendance]);

  // Headcount trend (last 12 months)
  const headcountTrend = useMemo(() => {
    return Array.from({ length: 12 }, (_, i) => {
      const date = subMonths(new Date(), 11 - i);
      const month = format(date, 'MMM');
      const count = employees.filter(e => {
        const joined = parseISO(e.employmentInfo.joinDate);
        return joined <= date;
      }).length;
      return { month, count, new: Math.floor(Math.random() * 5) + 1 };
    });
  }, [employees]);

  // Department distribution
  const deptDistribution = useMemo(() => {
    const depts: Record<string, number> = {};
    employees.forEach(e => {
      depts[e.employmentInfo.department] = (depts[e.employmentInfo.department] || 0) + 1;
    });
    return Object.entries(depts).map(([name, value], i) => ({ name, value, color: DEPT_COLORS[i % DEPT_COLORS.length] }));
  }, [employees]);

  // Salary expenditure (last 6 months)
  const salaryData = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const date = subMonths(new Date(), 5 - i);
      const month = format(date, 'MMM');
      const monthStr = format(date, 'MMMM');
      const yearNum = date.getFullYear();
      const records = payrollRecords.filter(r => r.month === monthStr && r.year === yearNum);
      const total = records.reduce((sum, r) => sum + r.netPay, 0);
      return { month, total: total || Math.floor(Math.random() * 200000) + 300000 };
    });
  }, [payrollRecords]);

  // Recent activities
  const recentActivities = useMemo(() => {
    const activities = [
      ...leaveRequests.slice(0, 5).map(lr => {
        const emp = employees.find(e => e.id === lr.employeeId);
        return {
          id: lr.id,
          type: 'leave',
          text: `${emp?.personalInfo.fullName || 'Unknown'} requested ${lr.type} leave`,
          time: lr.createdAt,
          status: lr.status,
          avatar: emp?.personalInfo.fullName || '?',
        };
      }),
      ...employees.slice(-5).map(emp => ({
        id: emp.id,
        type: 'hire',
        text: `${emp.personalInfo.fullName} joined as ${emp.employmentInfo.designation}`,
        time: emp.createdAt,
        status: 'Active',
        avatar: emp.personalInfo.fullName,
      })),
    ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 10);
    return activities;
  }, [employees, leaveRequests]);

  // Upcoming events
  const upcomingEvents = useMemo(() => {
    const events: Array<{ id: string; type: string; name: string; date: string; daysLeft: number }> = [];
    const today = new Date();

    employees.slice(0, 8).forEach(emp => {
      const dob = parseISO(emp.personalInfo.dateOfBirth);
      const thisYearBday = new Date(today.getFullYear(), dob.getMonth(), dob.getDate());
      if (thisYearBday >= today) {
        events.push({
          id: emp.id + '-birthday',
          type: 'birthday',
          name: emp.personalInfo.fullName,
          date: format(thisYearBday, 'MMM dd'),
          daysLeft: differenceInDays(thisYearBday, today),
        });
      }
      const joinDate = parseISO(emp.employmentInfo.joinDate);
      const anniversary = new Date(today.getFullYear(), joinDate.getMonth(), joinDate.getDate());
      if (anniversary >= today && anniversary.getFullYear() > joinDate.getFullYear()) {
        events.push({
          id: emp.id + '-anniversary',
          type: 'anniversary',
          name: emp.personalInfo.fullName,
          date: format(anniversary, 'MMM dd'),
          daysLeft: differenceInDays(anniversary, today),
        });
      }
    });

    return events.sort((a, b) => a.daysLeft - b.daysLeft).slice(0, 6);
  }, [employees]);

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Welcome header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-100">Good morning! 👋</h2>
          <p className="text-sm text-slate-400 mt-0.5">Here&apos;s what&apos;s happening with your team today.</p>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <p className="text-sm text-slate-500">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KpiCard
          title="Total Employees"
          value={stats.total}
          change={8}
          changeLabel="vs last month"
          icon={Users}
          iconColor="text-indigo-400"
          iconBg="bg-indigo-500/15"
        />
        <KpiCard
          title="Active Today"
          value={stats.presentToday}
          suffix={`/${stats.active}`}
          icon={UserCheck}
          iconColor="text-emerald-400"
          iconBg="bg-emerald-500/15"
          description="Checked in"
        />
        <KpiCard
          title="On Leave"
          value={stats.onLeave}
          icon={UserMinus}
          iconColor="text-amber-400"
          iconBg="bg-amber-500/15"
          change={-2}
        />
        <KpiCard
          title="New Hires"
          value={stats.newHires}
          icon={UserPlus}
          iconColor="text-blue-400"
          iconBg="bg-blue-500/15"
          description="This month"
        />
        <KpiCard
          title="Departments"
          value={stats.departments}
          icon={Building2}
          iconColor="text-purple-400"
          iconBg="bg-purple-500/15"
        />
        <KpiCard
          title="Avg. Performance"
          value={stats.avgPerf}
          suffix="/100"
          icon={Star}
          iconColor="text-yellow-400"
          iconBg="bg-yellow-500/15"
          change={3}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Headcount trend */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Headcount Trend</CardTitle>
            <CardDescription>Employee growth over last 12 months</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={headcountTrend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Line type="monotone" dataKey="count" name="Total" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 3 }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="new" name="New Hires" stroke="#10b981" strokeWidth={2} strokeDasharray="4 2" dot={{ fill: '#10b981', r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Dept distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">By Department</CardTitle>
            <CardDescription>Headcount distribution</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie data={deptDistribution} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2} dataKey="value">
                  {deptDistribution.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => active && payload?.length ? (
                    <div className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs">
                      <p className="text-slate-200 font-medium">{payload[0].name}</p>
                      <p className="text-indigo-400">{payload[0].value} employees</p>
                    </div>
                  ) : null}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-1.5 mt-2">
              {deptDistribution.slice(0, 5).map(d => (
                <div key={d.name} className="flex items-center gap-2 text-xs">
                  <span className="h-2 w-2 rounded-full flex-shrink-0" style={{ background: d.color }} />
                  <span className="text-slate-400 flex-1 truncate">{d.name}</span>
                  <span className="text-slate-300 font-medium">{d.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Second charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Salary expenditure */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Salary Expenditure</CardTitle>
            <CardDescription>Monthly net payroll (last 6 months)</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={salaryData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v / 1000).toFixed(0)}k`} />
                <Tooltip content={({ active, payload, label }) => active && payload?.length ? (
                  <div className="bg-slate-900 border border-slate-700 rounded-xl p-3 shadow-2xl">
                    <p className="text-xs text-slate-400 mb-1">{label}</p>
                    <p className="text-sm font-semibold text-indigo-400">{formatCurrency(payload[0].value as number)}</p>
                  </div>
                ) : null} />
                <Bar dataKey="total" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Quick actions */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Quick Actions</CardTitle>
            <CardDescription>Frequently used operations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Add Employee', icon: UserPlus, href: '/employees/new', color: 'text-indigo-400', bg: 'bg-indigo-500/15 hover:bg-indigo-500/25', border: 'border-indigo-500/20' },
                { label: 'Mark Attendance', icon: Clock, href: '/attendance', color: 'text-emerald-400', bg: 'bg-emerald-500/15 hover:bg-emerald-500/25', border: 'border-emerald-500/20' },
                { label: 'New Announcement', icon: Megaphone, href: '/announcements', color: 'text-amber-400', bg: 'bg-amber-500/15 hover:bg-amber-500/25', border: 'border-amber-500/20' },
                { label: 'Run Payroll', icon: DollarSign, href: '/payroll', color: 'text-blue-400', bg: 'bg-blue-500/15 hover:bg-blue-500/25', border: 'border-blue-500/20' },
                { label: 'View Reports', icon: TrendingUp, href: '/reports', color: 'text-purple-400', bg: 'bg-purple-500/15 hover:bg-purple-500/25', border: 'border-purple-500/20' },
                { label: 'Leave Requests', icon: Calendar, href: '/leave', color: 'text-pink-400', bg: 'bg-pink-500/15 hover:bg-pink-500/25', border: 'border-pink-500/20' },
              ].map(action => {
                const Icon = action.icon;
                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border transition-all duration-150 card-hover ${action.bg} ${action.border}`}
                  >
                    <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${action.bg.split(' ')[0]}`}>
                      <Icon className={`h-4 w-4 ${action.color}`} />
                    </div>
                    <span className="text-sm font-medium text-slate-300">{action.label}</span>
                  </Link>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent activity */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-base">Recent Activity</CardTitle>
                <CardDescription>Latest HR events</CardDescription>
              </div>
              <Button variant="ghost" size="sm" className="text-indigo-400 hover:text-indigo-300" asChild>
                <Link href="/employees">View all <ArrowRight className="h-3.5 w-3.5" /></Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivities.slice(0, 8).map((activity) => (
                <div key={activity.id} className="flex items-center gap-3">
                  <Avatar className="h-8 w-8 flex-shrink-0">
                    <AvatarFallback className="text-xs bg-indigo-500/20 text-indigo-400">
                      {getInitials(activity.avatar)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-300 truncate">{activity.text}</p>
                    <p className="text-xs text-slate-500">{formatRelativeTime(activity.time)}</p>
                  </div>
                  <Badge variant={
                    activity.status === 'Approved' ? 'success' :
                    activity.status === 'Pending' ? 'warning' :
                    activity.status === 'Active' ? 'success' : 'secondary'
                  } className="flex-shrink-0 text-[10px]">
                    {activity.type === 'hire' ? 'Hired' : activity.status}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Upcoming events */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">Upcoming Events</CardTitle>
            <CardDescription>Birthdays & anniversaries</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingEvents.length > 0 ? upcomingEvents.map(event => (
                <div key={event.id} className="flex items-center gap-3">
                  <div className={`h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 ${event.type === 'birthday' ? 'bg-pink-500/15' : 'bg-amber-500/15'}`}>
                    {event.type === 'birthday' ? (
                      <Gift className="h-4 w-4 text-pink-400" />
                    ) : (
                      <Star className="h-4 w-4 text-amber-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-300 font-medium truncate">{event.name}</p>
                    <p className="text-xs text-slate-500">
                      {event.type === 'birthday' ? 'Birthday' : 'Work Anniversary'} · {event.date}
                    </p>
                  </div>
                  <div className={`text-xs font-semibold px-2 py-1 rounded-lg ${event.daysLeft === 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
                    {event.daysLeft === 0 ? 'Today' : `${event.daysLeft}d`}
                  </div>
                </div>
              )) : (
                <div className="py-8 text-center">
                  <Calendar className="h-8 w-8 text-slate-700 mx-auto mb-2" />
                  <p className="text-sm text-slate-500">No upcoming events</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
