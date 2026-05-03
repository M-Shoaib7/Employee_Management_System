'use client';
import React, { useState, useMemo } from 'react';
import { format, subMonths } from 'date-fns';
import { DollarSign, TrendingUp, Users, Download, Play, Printer, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { useEmployeeStore, usePayrollStore } from '@/hooks/use-store';
import { useToast } from '@/contexts/toast-context';
import { formatCurrency, getInitials, getAvatarColor } from '@/lib/utils';
import { cn } from '@/lib/utils';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export default function PayrollPage() {
  const { employees } = useEmployeeStore();
  const { payrollRecords, updatePayroll } = usePayrollStore();
  const { success } = useToast();

  const currentMonth = format(new Date(), 'MMMM');
  const currentYear = new Date().getFullYear();

  const [selectedMonth, setSelectedMonth] = useState(currentMonth);
  const [selectedYear, setSelectedYear] = useState(String(currentYear));
  const [payslipEmployee, setPayslipEmployee] = useState<string | null>(null);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  const monthRecords = useMemo(() => {
    return payrollRecords.filter(r => r.month === selectedMonth && r.year === parseInt(selectedYear));
  }, [payrollRecords, selectedMonth, selectedYear]);

  const totals = useMemo(() => ({
    gross: monthRecords.reduce((sum, r) => sum + r.baseSalary + r.allowances, 0),
    deductions: monthRecords.reduce((sum, r) => sum + r.deductions, 0),
    bonus: monthRecords.reduce((sum, r) => sum + r.bonus, 0),
    net: monthRecords.reduce((sum, r) => sum + r.netPay, 0),
    paid: monthRecords.filter(r => r.status === 'Paid').length,
    pending: monthRecords.filter(r => r.status !== 'Paid').length,
  }), [monthRecords]);

  const getEmployee = (id: string) => employees.find(e => e.id === id);

  const handleRunPayroll = () => {
    monthRecords.filter(r => r.status === 'Pending').forEach(r => {
      updatePayroll(r.id, { status: 'Processing' });
    });
    setTimeout(() => {
      monthRecords.forEach(r => {
        updatePayroll(r.id, { status: 'Paid', paidAt: new Date().toISOString() });
      });
      success('Payroll processed!', `${monthRecords.length} employees paid successfully.`);
    }, 1500);
    success('Processing payroll...', 'Please wait while we process the payments.');
  };

  const exportCSV = () => {
    const headers = ['ID', 'Name', 'Department', 'Base Salary', 'Allowances', 'Deductions', 'Bonus', 'Net Pay', 'Status'];
    const rows = monthRecords.map(r => {
      const emp = getEmployee(r.employeeId);
      return [r.employeeId, emp?.personalInfo.fullName || '', emp?.employmentInfo.department || '', r.baseSalary, r.allowances, r.deductions, r.bonus, r.netPay, r.status];
    });
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = `payroll-${selectedMonth}-${selectedYear}.csv`; a.click();
    success('Export complete', 'Payroll exported as CSV.');
  };

  const payslipData = payslipEmployee ? (() => {
    const rec = monthRecords.find(r => r.employeeId === payslipEmployee);
    const emp = getEmployee(payslipEmployee);
    return { rec, emp };
  })() : null;

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <Select value={selectedMonth} onValueChange={setSelectedMonth}>
          <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
          <SelectContent>{MONTHS.map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={selectedYear} onValueChange={setSelectedYear}>
          <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
          <SelectContent>
            {[2026, 2025, 2024].map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="flex items-center gap-2 ml-auto">
          <Button variant="outline" size="sm" onClick={exportCSV}><Download className="h-4 w-4" /> Export</Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button><Play className="h-4 w-4" /> Run Payroll</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Run Payroll for {selectedMonth} {selectedYear}</AlertDialogTitle>
                <AlertDialogDescription>
                  This will process payroll for {monthRecords.filter(r => r.status !== 'Paid').length} employees with a total payout of {formatCurrency(totals.net)}. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleRunPayroll}>Run Payroll</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Gross', value: totals.gross, icon: DollarSign, color: 'text-indigo-400', bg: 'bg-indigo-500/15' },
          { label: 'Total Deductions', value: totals.deductions, icon: TrendingUp, color: 'text-rose-400', bg: 'bg-rose-500/15' },
          { label: 'Total Net Pay', value: totals.net, icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-500/15' },
          { label: 'Employees Paid', value: totals.paid, icon: Users, color: 'text-amber-400', bg: 'bg-amber-500/15', isCount: true },
        ].map(stat => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="p-4 rounded-2xl border border-slate-800 bg-slate-900/50">
              <div className={cn('h-9 w-9 rounded-xl flex items-center justify-center mb-3', stat.bg)}>
                <Icon className={cn('h-4.5 w-4.5', stat.color)} />
              </div>
              <p className={cn('text-2xl font-bold text-slate-100')}>{stat.isCount ? stat.value : formatCurrency(stat.value)}</p>
              <p className="text-xs text-slate-400">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Payroll table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Payroll — {selectedMonth} {selectedYear}</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/60">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Employee</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Base Salary</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Allowances</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Deductions</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Bonus</th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase">Net Pay</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {monthRecords.slice(0, 20).map(rec => {
                  const emp = getEmployee(rec.employeeId);
                  const pieData = [
                    { name: 'Base', value: rec.baseSalary },
                    { name: 'Allowances', value: rec.allowances },
                    { name: 'Deductions', value: rec.deductions },
                    { name: 'Bonus', value: rec.bonus },
                  ];
                  return (
                    <React.Fragment key={rec.id}>
                      <tr className="hover:bg-slate-800/20 transition-colors">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar className="h-8 w-8">
                              <AvatarFallback className={cn('text-xs text-white', emp ? getAvatarColor(emp.personalInfo.fullName) : 'bg-slate-700')}>
                                {emp ? getInitials(emp.personalInfo.fullName) : '?'}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="text-slate-200 font-medium">{emp?.personalInfo.fullName || rec.employeeId}</p>
                              <p className="text-xs text-slate-500">{emp?.employmentInfo.department}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right text-slate-400">{formatCurrency(rec.baseSalary)}</td>
                        <td className="px-4 py-3 text-right text-emerald-400">+{formatCurrency(rec.allowances)}</td>
                        <td className="px-4 py-3 text-right text-rose-400">-{formatCurrency(rec.deductions)}</td>
                        <td className="px-4 py-3 text-right text-amber-400">{rec.bonus > 0 ? `+${formatCurrency(rec.bonus)}` : '—'}</td>
                        <td className="px-4 py-3 text-right font-semibold text-slate-100">{formatCurrency(rec.netPay)}</td>
                        <td className="px-4 py-3">
                          <span className={cn(
                            'text-xs px-2.5 py-1 rounded-full font-medium',
                            rec.status === 'Paid' ? 'bg-emerald-500/15 text-emerald-400' :
                            rec.status === 'Processing' ? 'bg-amber-500/15 text-amber-400' :
                            'bg-slate-700 text-slate-400'
                          )}>{rec.status}</span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon-sm" onClick={() => setExpandedRow(expandedRow === rec.id ? null : rec.id)} className="text-slate-400">
                              <ChevronDown className={cn('h-4 w-4 transition-transform', expandedRow === rec.id && 'rotate-180')} />
                            </Button>
                            <Button variant="ghost" size="icon-sm" onClick={() => setPayslipEmployee(rec.employeeId)} className="text-slate-400 hover:text-indigo-400" title="View Payslip">
                              <Printer className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                      {expandedRow === rec.id && (
                        <tr>
                          <td colSpan={8} className="px-6 py-4 bg-slate-900/40">
                            <div className="flex items-center gap-8">
                              <div className="w-[140px] h-[140px]">
                                <ResponsiveContainer width="100%" height="100%">
                                  <PieChart>
                                    <Pie data={pieData.filter(d => d.value > 0)} cx="50%" cy="50%" innerRadius={35} outerRadius={60} paddingAngle={2} dataKey="value">
                                      {pieData.map((_, i) => (
                                        <Cell key={i} fill={['#6366f1', '#10b981', '#f43f5e', '#f59e0b'][i]} />
                                      ))}
                                    </Pie>
                                    <Tooltip formatter={(v) => formatCurrency(v as number)} />
                                  </PieChart>
                                </ResponsiveContainer>
                              </div>
                              <div className="space-y-2">
                                {[
                                  { label: 'Base Salary', value: rec.baseSalary, color: 'text-indigo-400' },
                                  { label: 'Allowances', value: rec.allowances, color: 'text-emerald-400' },
                                  { label: 'Deductions', value: -rec.deductions, color: 'text-rose-400' },
                                  { label: 'Bonus', value: rec.bonus, color: 'text-amber-400' },
                                  { label: 'Net Pay', value: rec.netPay, color: 'text-slate-100' },
                                ].map(item => (
                                  <div key={item.label} className="flex items-center gap-4 text-sm">
                                    <span className="text-slate-500 w-28">{item.label}</span>
                                    <span className={cn('font-medium', item.color)}>{item.value > 0 ? '+' : ''}{formatCurrency(Math.abs(item.value))}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
            {monthRecords.length === 0 && (
              <div className="py-12 text-center text-slate-500">No payroll records for this period</div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Payslip modal */}
      <Dialog open={!!payslipEmployee} onOpenChange={() => setPayslipEmployee(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Payslip — {selectedMonth} {selectedYear}</DialogTitle></DialogHeader>
          {payslipData?.rec && payslipData?.emp && (
            <div className="space-y-4 py-2">
              <div className="flex items-center justify-between p-4 rounded-xl bg-indigo-600/10 border border-indigo-500/20">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarFallback className={cn('text-white', getAvatarColor(payslipData.emp.personalInfo.fullName))}>
                      {getInitials(payslipData.emp.personalInfo.fullName)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-semibold text-slate-100">{payslipData.emp.personalInfo.fullName}</p>
                    <p className="text-xs text-slate-400">{payslipData.emp.employmentInfo.designation}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500 font-mono">{payslipData.emp.id}</p>
                  <p className="text-xs text-slate-500">{payslipData.emp.employmentInfo.department}</p>
                </div>
              </div>
              <div className="space-y-2">
                {[
                  { label: 'Basic Salary', value: formatCurrency(payslipData.rec.baseSalary), color: '' },
                  { label: 'Allowances', value: `+${formatCurrency(payslipData.rec.allowances)}`, color: 'text-emerald-400' },
                  { label: 'Bonus', value: payslipData.rec.bonus > 0 ? `+${formatCurrency(payslipData.rec.bonus)}` : '—', color: 'text-amber-400' },
                  { label: 'Deductions', value: `-${formatCurrency(payslipData.rec.deductions)}`, color: 'text-rose-400' },
                ].map(item => (
                  <div key={item.label} className="flex justify-between text-sm py-1.5 border-b border-slate-800">
                    <span className="text-slate-400">{item.label}</span>
                    <span className={cn('font-medium text-slate-300', item.color)}>{item.value}</span>
                  </div>
                ))}
                <div className="flex justify-between text-base py-2 font-semibold">
                  <span className="text-slate-200">Net Pay</span>
                  <span className="text-emerald-400 text-lg">{formatCurrency(payslipData.rec.netPay)}</span>
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-800/40 text-center">
                <span className={cn('text-sm font-medium', payslipData.rec.status === 'Paid' ? 'text-emerald-400' : 'text-amber-400')}>
                  Status: {payslipData.rec.status}
                </span>
                {payslipData.rec.paidAt && <p className="text-xs text-slate-500 mt-0.5">Paid on {new Date(payslipData.rec.paidAt).toLocaleDateString()}</p>}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPayslipEmployee(null)}>Close</Button>
            <Button onClick={() => window.print()}><Printer className="h-4 w-4" /> Print</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
