'use client';
import React, { useState, useMemo } from 'react';
import { format, subDays } from 'date-fns';
import { Calendar, CheckCircle, XCircle, Clock, AlertCircle, Download, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useEmployeeStore, useAttendanceStore } from '@/hooks/use-store';
import { useToast } from '@/contexts/toast-context';
import { getInitials, getAvatarColor } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { AttendanceRecord } from '@/lib/types';

const STATUS_CONFIG = {
  Present: { color: 'text-emerald-400', bg: 'bg-emerald-500/15', border: 'border-emerald-500/30', icon: CheckCircle },
  Absent: { color: 'text-rose-400', bg: 'bg-rose-500/15', border: 'border-rose-500/30', icon: XCircle },
  Late: { color: 'text-amber-400', bg: 'bg-amber-500/15', border: 'border-amber-500/30', icon: Clock },
  'Half Day': { color: 'text-blue-400', bg: 'bg-blue-500/15', border: 'border-blue-500/30', icon: AlertCircle },
  'On Leave': { color: 'text-purple-400', bg: 'bg-purple-500/15', border: 'border-purple-500/30', icon: Calendar },
  Holiday: { color: 'text-slate-400', bg: 'bg-slate-500/15', border: 'border-slate-500/30', icon: Calendar },
};

export default function AttendancePage() {
  const { employees } = useEmployeeStore();
  const { attendance, markAttendance, getDateAttendance } = useAttendanceStore();
  const { success } = useToast();

  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [search, setSearch] = useState('');

  const todayRecords = useMemo(() => getDateAttendance(selectedDate), [getDateAttendance, selectedDate]);

  const stats = useMemo(() => {
    const present = todayRecords.filter(a => a.status === 'Present').length;
    const absent = todayRecords.filter(a => a.status === 'Absent').length;
    const late = todayRecords.filter(a => a.status === 'Late').length;
    const onLeave = todayRecords.filter(a => a.status === 'On Leave').length;
    const halfDay = todayRecords.filter(a => a.status === 'Half Day').length;
    const notMarked = employees.length - todayRecords.length;
    return { present, absent, late, onLeave, halfDay, notMarked };
  }, [todayRecords, employees]);

  const filteredEmployees = useMemo(() => {
    return employees.filter(e => {
      if (search) {
        const q = search.toLowerCase();
        return e.personalInfo.fullName.toLowerCase().includes(q) ||
               e.employmentInfo.department.toLowerCase().includes(q) ||
               e.id.toLowerCase().includes(q);
      }
      return true;
    });
  }, [employees, search]);

  const getEmployeeRecord = (empId: string) => todayRecords.find(r => r.employeeId === empId);

  const handleMark = (empId: string, status: AttendanceRecord['status']) => {
    const existing = getEmployeeRecord(empId);
    const record: AttendanceRecord = {
      id: existing?.id || `ATT-${empId}-${selectedDate}`,
      employeeId: empId,
      date: selectedDate,
      status,
      checkIn: status === 'Present' ? '09:00' : status === 'Late' ? '10:30' : undefined,
      checkOut: status === 'Present' ? '18:00' : status === 'Late' ? '18:00' : undefined,
      hoursWorked: status === 'Present' ? 9 : status === 'Late' ? 7.5 : status === 'Half Day' ? 4 : 0,
    };
    markAttendance(record);
    success('Attendance marked', `Status updated to ${status}`);
  };

  const markAllPresent = () => {
    employees.forEach(emp => {
      const existing = getEmployeeRecord(emp.id);
      if (!existing) {
        handleMark(emp.id, 'Present');
      }
    });
    success('Bulk update complete', `All unmarked employees marked as Present`);
  };

  const exportCSV = () => {
    const headers = ['Employee ID', 'Name', 'Department', 'Check In', 'Check Out', 'Hours', 'Status'];
    const rows = filteredEmployees.map(emp => {
      const rec = getEmployeeRecord(emp.id);
      return [emp.id, emp.personalInfo.fullName, emp.employmentInfo.department, rec?.checkIn || '', rec?.checkOut || '', rec?.hoursWorked || '', rec?.status || 'Not Marked'];
    });
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `attendance-${selectedDate}.csv`; a.click();
    success('Export complete', 'Attendance data exported as CSV.');
  };

  const navigateDate = (days: number) => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + days);
    setSelectedDate(format(current, 'yyyy-MM-dd'));
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Date nav */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <Button variant="outline" size="icon-sm" onClick={() => navigateDate(-1)}><ChevronLeft className="h-4 w-4" /></Button>
          <Input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="w-44" />
          <Button variant="outline" size="icon-sm" onClick={() => navigateDate(1)} disabled={selectedDate >= format(new Date(), 'yyyy-MM-dd')}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setSelectedDate(format(new Date(), 'yyyy-MM-dd'))} className="text-indigo-400">Today</Button>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          <Button variant="outline" size="sm" onClick={markAllPresent}><CheckCircle className="h-4 w-4" /> Mark All Present</Button>
          <Button variant="outline" size="sm" onClick={exportCSV}><Download className="h-4 w-4" /> Export</Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Present', value: stats.present, config: STATUS_CONFIG.Present },
          { label: 'Absent', value: stats.absent, config: STATUS_CONFIG.Absent },
          { label: 'Late', value: stats.late, config: STATUS_CONFIG.Late },
          { label: 'On Leave', value: stats['onLeave'], config: STATUS_CONFIG['On Leave'] },
          { label: 'Half Day', value: stats.halfDay, config: STATUS_CONFIG['Half Day'] },
          { label: 'Not Marked', value: stats.notMarked, config: { color: 'text-slate-400', bg: 'bg-slate-500/15', border: 'border-slate-500/30', icon: AlertCircle } },
        ].map(({ label, value, config }) => {
          const Icon = config.icon;
          return (
            <div key={label} className={cn('p-4 rounded-2xl border bg-slate-900/50', config.border)}>
              <div className={cn('h-9 w-9 rounded-xl flex items-center justify-center mb-2', config.bg)}>
                <Icon className={cn('h-4.5 w-4.5', config.color)} />
              </div>
              <p className="text-2xl font-bold text-slate-100">{value}</p>
              <p className="text-xs text-slate-400">{label}</p>
            </div>
          );
        })}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
        <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search employees..." className="pl-9" />
      </div>

      {/* Attendance table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Attendance — {new Date(selectedDate).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/60">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Employee</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Department</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Check In</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Check Out</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Hours</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Mark As</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {filteredEmployees.map(emp => {
                  const rec = getEmployeeRecord(emp.id);
                  return (
                    <tr key={emp.id} className="hover:bg-slate-800/20 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className={cn('text-xs text-white', getAvatarColor(emp.personalInfo.fullName))}>
                              {getInitials(emp.personalInfo.fullName)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium text-slate-200">{emp.personalInfo.fullName}</p>
                            <p className="text-xs text-slate-500 font-mono">{emp.id}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-400">{emp.employmentInfo.department}</td>
                      <td className="px-4 py-3 text-sm font-mono text-slate-400">{rec?.checkIn || '—'}</td>
                      <td className="px-4 py-3 text-sm font-mono text-slate-400">{rec?.checkOut || '—'}</td>
                      <td className="px-4 py-3 text-sm text-slate-400">{rec?.hoursWorked ? `${rec.hoursWorked}h` : '—'}</td>
                      <td className="px-4 py-3">
                        {rec ? (
                          <span className={cn(
                            'text-xs px-2.5 py-1 rounded-full font-medium border',
                            STATUS_CONFIG[rec.status]?.bg,
                            STATUS_CONFIG[rec.status]?.color,
                            STATUS_CONFIG[rec.status]?.border,
                          )}>
                            {rec.status}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-600 px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700">Not marked</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          {(['Present', 'Absent', 'Late', 'Half Day'] as const).map(status => (
                            <button
                              key={status}
                              onClick={() => handleMark(emp.id, status)}
                              className={cn(
                                'text-[10px] px-2 py-1 rounded-lg border font-medium transition-all duration-150',
                                rec?.status === status
                                  ? `${STATUS_CONFIG[status].bg} ${STATUS_CONFIG[status].color} ${STATUS_CONFIG[status].border}`
                                  : 'border-slate-700 text-slate-500 hover:border-slate-600 hover:text-slate-300'
                              )}
                            >
                              {status === 'Half Day' ? 'Half' : status}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
