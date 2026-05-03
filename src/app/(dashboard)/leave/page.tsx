'use client';
import React, { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { Plus, Check, X, Calendar, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { useEmployeeStore, useLeaveStore } from '@/hooks/use-store';
import { useToast } from '@/contexts/toast-context';
import { formatDate, getInitials, getAvatarColor } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { LeaveRequest } from '@/lib/types';
import { differenceInDays, parseISO } from 'date-fns';

export default function LeavePage() {
  const { employees } = useEmployeeStore();
  const { leaveRequests, leaveBalances, addLeaveRequest, updateLeaveRequest } = useLeaveStore();
  const { success, warning } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [form, setForm] = useState({
    employeeId: '',
    type: 'Annual' as LeaveRequest['type'],
    fromDate: '',
    toDate: '',
    reason: '',
  });

  const getEmployee = (id: string) => employees.find(e => e.id === id);

  const filtered = useMemo(() => {
    return leaveRequests.filter(r => {
      const emp = getEmployee(r.employeeId);
      const matchSearch = !search || emp?.personalInfo.fullName.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || r.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [leaveRequests, search, statusFilter, employees]);

  const stats = useMemo(() => ({
    pending: leaveRequests.filter(r => r.status === 'Pending').length,
    approved: leaveRequests.filter(r => r.status === 'Approved').length,
    rejected: leaveRequests.filter(r => r.status === 'Rejected').length,
  }), [leaveRequests]);

  const handleSubmit = () => {
    if (!form.employeeId || !form.fromDate || !form.toDate || !form.reason) {
      warning('Missing fields', 'Please fill all required fields.');
      return;
    }
    const days = differenceInDays(parseISO(form.toDate), parseISO(form.fromDate)) + 1;
    const newRequest: LeaveRequest = {
      id: `LVR-${Date.now()}`,
      employeeId: form.employeeId,
      type: form.type,
      fromDate: form.fromDate,
      toDate: form.toDate,
      days,
      reason: form.reason,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    addLeaveRequest(newRequest);
    success('Leave request submitted', 'The request is now pending approval.');
    setModalOpen(false);
    setForm({ employeeId: '', type: 'Annual', fromDate: '', toDate: '', reason: '' });
  };

  const handleApprove = (id: string) => {
    updateLeaveRequest(id, { status: 'Approved', approvedBy: 'admin' });
    success('Leave approved', 'The leave request has been approved.');
  };

  const handleReject = (id: string) => {
    updateLeaveRequest(id, { status: 'Rejected' });
    warning('Leave rejected', 'The leave request has been rejected.');
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Pending', value: stats.pending, color: 'text-amber-400', bg: 'bg-amber-500/15', border: 'border-amber-500/30' },
          { label: 'Approved', value: stats.approved, color: 'text-emerald-400', bg: 'bg-emerald-500/15', border: 'border-emerald-500/30' },
          { label: 'Rejected', value: stats.rejected, color: 'text-rose-400', bg: 'bg-rose-500/15', border: 'border-rose-500/30' },
        ].map(stat => (
          <div key={stat.label} className={cn('p-4 rounded-2xl border', stat.border, 'bg-slate-900/50')}>
            <p className={cn('text-3xl font-bold', stat.color)}>{stat.value}</p>
            <p className="text-sm text-slate-400 mt-1">{stat.label}</p>
          </div>
        ))}
      </div>

      <Tabs defaultValue="requests">
        <div className="flex items-center justify-between mb-4">
          <TabsList>
            <TabsTrigger value="requests">Requests</TabsTrigger>
            <TabsTrigger value="balances">Balances</TabsTrigger>
          </TabsList>
          <Button onClick={() => setModalOpen(true)}><Plus className="h-4 w-4" /> New Request</Button>
        </div>

        <TabsContent value="requests">
          <div className="flex items-center gap-3 mb-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by employee..." className="pl-9" />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Pending">Pending</SelectItem>
                <SelectItem value="Approved">Approved</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/60">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Employee</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Type</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">From</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">To</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Days</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Reason</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {filtered.map(req => {
                      const emp = getEmployee(req.employeeId);
                      return (
                        <tr key={req.id} className="hover:bg-slate-800/20">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-7 w-7">
                                <AvatarFallback className={cn('text-xs text-white', emp ? getAvatarColor(emp.personalInfo.fullName) : 'bg-slate-700')}>
                                  {emp ? getInitials(emp.personalInfo.fullName) : '?'}
                                </AvatarFallback>
                              </Avatar>
                              <span className="text-slate-300">{emp?.personalInfo.fullName || req.employeeId}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="text-xs px-2 py-1 rounded-lg bg-indigo-500/15 text-indigo-400 border border-indigo-500/20">{req.type}</span>
                          </td>
                          <td className="px-4 py-3 text-slate-400">{formatDate(req.fromDate)}</td>
                          <td className="px-4 py-3 text-slate-400">{formatDate(req.toDate)}</td>
                          <td className="px-4 py-3 font-medium text-slate-300">{req.days}</td>
                          <td className="px-4 py-3 text-slate-500 max-w-[150px] truncate">{req.reason}</td>
                          <td className="px-4 py-3">
                            <span className={cn(
                              'text-xs px-2.5 py-1 rounded-full font-medium',
                              req.status === 'Approved' ? 'bg-emerald-500/15 text-emerald-400' :
                              req.status === 'Pending' ? 'bg-amber-500/15 text-amber-400' :
                              'bg-rose-500/15 text-rose-400'
                            )}>{req.status}</span>
                          </td>
                          <td className="px-4 py-3">
                            {req.status === 'Pending' && (
                              <div className="flex items-center gap-1.5">
                                <Button size="icon-sm" variant="success" onClick={() => handleApprove(req.id)} title="Approve">
                                  <Check className="h-3.5 w-3.5" />
                                </Button>
                                <Button size="icon-sm" variant="destructive" onClick={() => handleReject(req.id)} title="Reject">
                                  <X className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                {filtered.length === 0 && (
                  <div className="py-12 text-center text-slate-500">No leave requests found</div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="balances">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/60">
                      <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Employee</th>
                      {['Annual', 'Sick', 'Casual', 'Unpaid'].map(t => (
                        <th key={t} className="px-4 py-3 text-center text-xs font-semibold text-slate-500 uppercase">{t}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {leaveBalances.slice(0, 20).map(bal => {
                      const emp = getEmployee(bal.employeeId);
                      if (!emp) return null;
                      return (
                        <tr key={bal.employeeId} className="hover:bg-slate-800/20">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-7 w-7">
                                <AvatarFallback className={cn('text-xs text-white', getAvatarColor(emp.personalInfo.fullName))}>
                                  {getInitials(emp.personalInfo.fullName)}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="text-slate-300">{emp.personalInfo.fullName}</p>
                                <p className="text-xs text-slate-500">{emp.employmentInfo.department}</p>
                              </div>
                            </div>
                          </td>
                          {['annual', 'sick', 'casual', 'unpaid'].map(type => {
                            const b = bal[type as keyof typeof bal] as { total: number; used: number };
                            const remaining = b.total - b.used;
                            return (
                              <td key={type} className="px-4 py-3">
                                <div className="text-center">
                                  <p className={cn('font-semibold text-sm', remaining === 0 ? 'text-rose-400' : remaining <= 3 ? 'text-amber-400' : 'text-slate-300')}>
                                    {remaining}/{b.total}
                                  </p>
                                  <Progress value={(b.used / b.total) * 100} className="h-1 mt-1.5 w-16 mx-auto" />
                                </div>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* New request modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>New Leave Request</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Employee <span className="text-rose-400">*</span></Label>
              <Select value={form.employeeId} onValueChange={v => setForm(p => ({ ...p, employeeId: v }))}>
                <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                <SelectContent>
                  {employees.map(e => <SelectItem key={e.id} value={e.id}>{e.personalInfo.fullName}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Leave Type</Label>
              <Select value={form.type} onValueChange={v => setForm(p => ({ ...p, type: v as LeaveRequest['type'] }))}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['Annual', 'Sick', 'Casual', 'Maternity', 'Paternity', 'Unpaid'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>From Date <span className="text-rose-400">*</span></Label>
                <Input type="date" value={form.fromDate} onChange={e => setForm(p => ({ ...p, fromDate: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>To Date <span className="text-rose-400">*</span></Label>
                <Input type="date" value={form.toDate} onChange={e => setForm(p => ({ ...p, toDate: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Reason <span className="text-rose-400">*</span></Label>
              <Textarea value={form.reason} onChange={e => setForm(p => ({ ...p, reason: e.target.value }))} placeholder="Reason for leave..." rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit}>Submit Request</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
