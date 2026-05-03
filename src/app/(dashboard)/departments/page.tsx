'use client';
import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Plus, Edit, Trash2, Users, DollarSign, TrendingUp, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useEmployeeStore, useDepartmentStore } from '@/hooks/use-store';
import { useToast } from '@/contexts/toast-context';
import { formatCurrency, getInitials, getAvatarColor, getDepartmentIcon } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { Department } from '@/lib/types';

const DEPT_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#eab308', '#10b981', '#14b8a6', '#3b82f6', '#06b6d4'];

export default function DepartmentsPage() {
  const { departments, addDepartment, updateDepartment, deleteDepartment } = useDepartmentStore();
  const { employees } = useEmployeeStore();
  const { success } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [form, setForm] = useState({ name: '', budget: '' });

  const deptStats = useMemo(() => {
    return departments.map((dept, i) => {
      const deptEmps = employees.filter(e => e.employmentInfo.department === dept.name);
      const head = employees.find(e => e.id === dept.headId);
      const avgSalary = deptEmps.length > 0
        ? Math.round(deptEmps.reduce((sum, e) => sum + e.compensation.baseSalary, 0) / deptEmps.length)
        : 0;
      const avgPerf = deptEmps.length > 0
        ? Math.round(deptEmps.reduce((sum, e) => sum + (e.performanceScore || 0), 0) / deptEmps.length)
        : 0;
      return { ...dept, deptEmps, head, avgSalary, avgPerf, color: DEPT_COLORS[i % DEPT_COLORS.length] };
    });
  }, [departments, employees]);

  const chartData = deptStats.map(d => ({
    name: d.name.length > 8 ? d.name.slice(0, 8) + '...' : d.name,
    fullName: d.name,
    employees: d.deptEmps.length,
    avgSalary: Math.round(d.avgSalary / 1000),
    avgPerf: d.avgPerf,
    color: d.color,
  }));

  const openAdd = () => { setEditingDept(null); setForm({ name: '', budget: '' }); setModalOpen(true); };
  const openEdit = (dept: Department) => { setEditingDept(dept); setForm({ name: dept.name, budget: String(dept.budget) }); setModalOpen(true); };

  const handleSave = () => {
    if (!form.name) return;
    if (editingDept) {
      updateDepartment(editingDept.id, { name: form.name, budget: parseInt(form.budget) || 0 });
      success('Department updated', `${form.name} has been updated.`);
    } else {
      const newDept: Department = {
        id: `DEPT-${Date.now()}`,
        name: form.name,
        icon: getDepartmentIcon(form.name),
        headId: '',
        budget: parseInt(form.budget) || 0,
        budgetSpent: 0,
        createdAt: new Date().toISOString().split('T')[0],
      };
      addDepartment(newDept);
      success('Department created', `${form.name} department has been added.`);
    }
    setModalOpen(false);
  };

  const handleDelete = (id: string, name: string) => {
    deleteDepartment(id);
    success('Department deleted', `${name} has been removed.`);
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-400">{departments.length} departments · {employees.length} total employees</p>
        </div>
        <Button onClick={openAdd}><Plus className="h-4 w-4" /> Add Department</Button>
      </div>

      {/* Department cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {deptStats.map(dept => (
          <Card key={dept.id} className="card-hover group overflow-hidden">
            <div className="h-1 w-full" style={{ background: dept.color }} />
            <CardContent className="p-5">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl flex items-center justify-center text-xl" style={{ background: dept.color + '20' }}>
                    {getDepartmentIcon(dept.name)}
                  </div>
                  <div>
                    <p className="font-semibold text-slate-100">{dept.name}</p>
                    <p className="text-xs text-slate-500">{dept.deptEmps.length} employees</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Button variant="ghost" size="icon-sm" onClick={() => openEdit(dept)} className="text-slate-400 hover:text-indigo-400">
                    <Edit className="h-3.5 w-3.5" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon-sm" className="text-slate-400 hover:text-rose-400">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Department</AlertDialogTitle>
                        <AlertDialogDescription>Delete {dept.name} department? This cannot be undone.</AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(dept.id, dept.name)}>Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>

              {/* Head */}
              {dept.head && (
                <div className="flex items-center gap-2 mb-4 p-2.5 rounded-xl bg-slate-800/50">
                  <Avatar className="h-7 w-7">
                    <AvatarFallback className={cn('text-xs text-white', getAvatarColor(dept.head.personalInfo.fullName))}>
                      {getInitials(dept.head.personalInfo.fullName)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-xs font-medium text-slate-300">{dept.head.personalInfo.fullName}</p>
                    <p className="text-[10px] text-slate-500">Department Head</p>
                  </div>
                </div>
              )}

              {/* Employee avatars */}
              <div className="flex items-center mb-4">
                {dept.deptEmps.slice(0, 5).map((emp, i) => (
                  <Avatar key={emp.id} className="h-7 w-7 border-2 border-slate-900" style={{ marginLeft: i > 0 ? '-8px' : 0 }}>
                    <AvatarFallback className={cn('text-[10px] text-white', getAvatarColor(emp.personalInfo.fullName))}>
                      {getInitials(emp.personalInfo.fullName)}
                    </AvatarFallback>
                  </Avatar>
                ))}
                {dept.deptEmps.length > 5 && (
                  <div className="h-7 w-7 rounded-full bg-slate-700 border-2 border-slate-900 flex items-center justify-center text-[10px] text-slate-400 font-medium" style={{ marginLeft: '-8px' }}>
                    +{dept.deptEmps.length - 5}
                  </div>
                )}
              </div>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div>
                  <p className="text-xs text-slate-500">Avg Salary</p>
                  <p className="text-sm font-semibold text-slate-200">{formatCurrency(dept.avgSalary)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Avg Performance</p>
                  <p className="text-sm font-semibold text-slate-200">{dept.avgPerf}/100</p>
                </div>
              </div>

              {/* Budget */}
              {dept.budget > 0 && (
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">Budget utilization</span>
                    <span className="text-slate-400">{Math.round(dept.budgetSpent / dept.budget * 100)}%</span>
                  </div>
                  <Progress value={(dept.budgetSpent / dept.budget) * 100} className="h-1.5" />
                  <div className="flex justify-between text-[10px] text-slate-600 mt-1">
                    <span>{formatCurrency(dept.budgetSpent)} spent</span>
                    <span>{formatCurrency(dept.budget)} total</span>
                  </div>
                </div>
              )}

              <Link href={`/employees?dept=${encodeURIComponent(dept.name)}`} className="mt-4 flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
                View employees <ArrowRight className="h-3 w-3" />
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Comparison chart */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Department Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip
                content={({ active, payload }) => active && payload?.length ? (
                  <div className="bg-slate-900 border border-slate-700 rounded-xl p-3 shadow-xl text-xs">
                    <p className="font-medium text-slate-200 mb-1">{payload[0]?.payload?.fullName}</p>
                    <p className="text-indigo-400">Employees: {payload[0]?.value}</p>
                    <p className="text-emerald-400">Avg Salary: ${payload[0]?.payload?.avgSalary}k</p>
                    <p className="text-amber-400">Performance: {payload[0]?.payload?.avgPerf}/100</p>
                  </div>
                ) : null}
              />
              <Bar dataKey="employees" radius={[6, 6, 0, 0]}>
                {chartData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Add/Edit Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingDept ? 'Edit Department' : 'Add Department'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Department Name</Label>
              <Input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="e.g. Engineering" />
            </div>
            <div className="space-y-2">
              <Label>Annual Budget (USD)</Label>
              <Input type="number" value={form.budget} onChange={e => setForm(p => ({ ...p, budget: e.target.value }))} placeholder="500000" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editingDept ? 'Save Changes' : 'Create Department'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
