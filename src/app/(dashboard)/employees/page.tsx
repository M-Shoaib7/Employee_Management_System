'use client';
import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import {
  Search, Plus, Filter, LayoutGrid, List, Download, Trash2,
  Edit, Eye, ChevronLeft, ChevronRight, Users, UserCheck,
  UserX, Clock, SortAsc, SortDesc, Mail, Phone, Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useEmployeeStore } from '@/hooks/use-store';
import { useToast } from '@/contexts/toast-context';
import { formatCurrency, formatDate, getInitials, getAvatarColor } from '@/lib/utils';
import { Employee } from '@/lib/types';
import { cn } from '@/lib/utils';

const ITEMS_PER_PAGE = 15;

type SortField = 'fullName' | 'joinDate' | 'department' | 'baseSalary' | 'performanceScore';
type SortOrder = 'asc' | 'desc';

function getStatusVariant(status: string) {
  switch (status) {
    case 'Active': return 'active';
    case 'On Leave': return 'leave';
    case 'Terminated': return 'terminated';
    case 'Probation': return 'probation';
    default: return 'default';
  }
}

function getEmploymentTypeVariant(type: string) {
  switch (type) {
    case 'Full-time': return 'full-time';
    case 'Part-time': return 'part-time';
    case 'Contract': return 'contract';
    case 'Intern': return 'intern';
    default: return 'default';
  }
}

export default function EmployeesPage() {
  const { employees, deleteEmployee } = useEmployeeStore();
  const { success } = useToast();

  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [view, setView] = useState<'table' | 'grid'>('table');
  const [page, setPage] = useState(1);
  const [sortField, setSortField] = useState<SortField>('fullName');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [selected, setSelected] = useState<string[]>([]);

  const departments = useMemo(() => [...new Set(employees.map(e => e.employmentInfo.department))].sort(), [employees]);

  const filtered = useMemo(() => {
    let result = employees;
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(e =>
        e.personalInfo.fullName.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q) ||
        e.employmentInfo.department.toLowerCase().includes(q) ||
        e.employmentInfo.designation.toLowerCase().includes(q) ||
        e.personalInfo.email.toLowerCase().includes(q)
      );
    }
    if (deptFilter !== 'all') result = result.filter(e => e.employmentInfo.department === deptFilter);
    if (statusFilter !== 'all') result = result.filter(e => e.employmentInfo.status === statusFilter);
    if (typeFilter !== 'all') result = result.filter(e => e.employmentInfo.employmentType === typeFilter);

    result = [...result].sort((a, b) => {
      let valA: string | number, valB: string | number;
      switch (sortField) {
        case 'fullName': valA = a.personalInfo.fullName; valB = b.personalInfo.fullName; break;
        case 'joinDate': valA = a.employmentInfo.joinDate; valB = b.employmentInfo.joinDate; break;
        case 'department': valA = a.employmentInfo.department; valB = b.employmentInfo.department; break;
        case 'baseSalary': valA = a.compensation.baseSalary; valB = b.compensation.baseSalary; break;
        case 'performanceScore': valA = a.performanceScore || 0; valB = b.performanceScore || 0; break;
        default: valA = ''; valB = '';
      }
      if (typeof valA === 'string') return sortOrder === 'asc' ? valA.localeCompare(valB as string) : (valB as string).localeCompare(valA);
      return sortOrder === 'asc' ? (valA as number) - (valB as number) : (valB as number) - (valA as number);
    });

    return result;
  }, [employees, search, deptFilter, statusFilter, typeFilter, sortField, sortOrder]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const stats = useMemo(() => ({
    total: employees.length,
    active: employees.filter(e => e.employmentInfo.status === 'Active').length,
    probation: employees.filter(e => e.employmentInfo.status === 'Probation').length,
    terminated: employees.filter(e => e.employmentInfo.status === 'Terminated').length,
  }), [employees]);

  const handleSort = (field: SortField) => {
    if (sortField === field) setSortOrder(o => o === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortOrder('asc'); }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null;
    return sortOrder === 'asc' ? <SortAsc className="h-3.5 w-3.5 ml-1 text-indigo-400" /> : <SortDesc className="h-3.5 w-3.5 ml-1 text-indigo-400" />;
  };

  const handleDelete = (id: string) => {
    deleteEmployee(id);
    success('Employee deleted', 'The employee record has been removed.');
    setSelected(prev => prev.filter(s => s !== id));
  };

  const exportCSV = () => {
    const headers = ['ID', 'Name', 'Department', 'Designation', 'Status', 'Type', 'Join Date', 'Salary'];
    const rows = filtered.map(e => [
      e.id, e.personalInfo.fullName, e.employmentInfo.department, e.employmentInfo.designation,
      e.employmentInfo.status, e.employmentInfo.employmentType, e.employmentInfo.joinDate, e.compensation.baseSalary
    ]);
    const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'employees.csv'; a.click();
    success('Export complete', 'Employee data exported as CSV.');
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Stats bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total', value: stats.total, icon: Users, color: 'text-slate-400', bg: 'bg-slate-800' },
          { label: 'Active', value: stats.active, icon: UserCheck, color: 'text-emerald-400', bg: 'bg-emerald-500/15' },
          { label: 'Probation', value: stats.probation, icon: Clock, color: 'text-indigo-400', bg: 'bg-indigo-500/15' },
          { label: 'Terminated', value: stats.terminated, icon: UserX, color: 'text-rose-400', bg: 'bg-rose-500/15' },
        ].map(stat => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="flex items-center gap-3 p-4 rounded-2xl border border-slate-800 bg-slate-900/50">
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center flex-shrink-0 ${stat.bg}`}>
                <Icon className={`h-5 w-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-slate-100">{stat.value}</p>
                <p className="text-xs text-slate-400">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
          <Input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search employees..."
            className="pl-9"
          />
        </div>

        <Select value={deptFilter} onValueChange={v => { setDeptFilter(v); setPage(1); }}>
          <SelectTrigger className="w-[160px]">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            {departments.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
          </SelectContent>
        </Select>

        <Select value={statusFilter} onValueChange={v => { setStatusFilter(v); setPage(1); }}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Active">Active</SelectItem>
            <SelectItem value="On Leave">On Leave</SelectItem>
            <SelectItem value="Probation">Probation</SelectItem>
            <SelectItem value="Terminated">Terminated</SelectItem>
          </SelectContent>
        </Select>

        <Select value={typeFilter} onValueChange={v => { setTypeFilter(v); setPage(1); }}>
          <SelectTrigger className="w-[140px]">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="Full-time">Full-time</SelectItem>
            <SelectItem value="Part-time">Part-time</SelectItem>
            <SelectItem value="Contract">Contract</SelectItem>
            <SelectItem value="Intern">Intern</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex items-center gap-1 ml-auto">
          <Button variant="outline" size="icon-sm" onClick={exportCSV} title="Export CSV">
            <Download className="h-4 w-4" />
          </Button>
          <div className="flex items-center border border-slate-700 rounded-xl overflow-hidden">
            <button
              onClick={() => setView('table')}
              className={cn('px-3 py-2 transition-colors', view === 'table' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200')}
            >
              <List className="h-4 w-4" />
            </button>
            <button
              onClick={() => setView('grid')}
              className={cn('px-3 py-2 transition-colors', view === 'grid' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200')}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
          <Button asChild>
            <Link href="/employees/new">
              <Plus className="h-4 w-4" /> Add Employee
            </Link>
          </Button>
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">
          Showing <span className="text-slate-200 font-medium">{paginated.length}</span> of <span className="text-slate-200 font-medium">{filtered.length}</span> employees
        </p>
        {filtered.length !== employees.length && (
          <button onClick={() => { setSearch(''); setDeptFilter('all'); setStatusFilter('all'); setTypeFilter('all'); }} className="text-xs text-indigo-400 hover:text-indigo-300">
            Clear filters
          </button>
        )}
      </div>

      {/* Table view */}
      {view === 'table' && (
        <div className="rounded-2xl border border-slate-800 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80">
                  <th className="px-4 py-3 text-left">
                    <input
                      type="checkbox"
                      checked={selected.length === paginated.length && paginated.length > 0}
                      onChange={e => setSelected(e.target.checked ? paginated.map(e => e.id) : [])}
                      className="rounded border-slate-600 bg-slate-800 text-indigo-600"
                    />
                  </th>
                  {[
                    { label: 'Employee', field: 'fullName' as SortField },
                    { label: 'Department', field: 'department' as SortField },
                    { label: 'Type', field: null },
                    { label: 'Status', field: null },
                    { label: 'Join Date', field: 'joinDate' as SortField },
                    { label: 'Salary', field: 'baseSalary' as SortField },
                    { label: 'Performance', field: 'performanceScore' as SortField },
                    { label: 'Actions', field: null },
                  ].map(col => (
                    <th
                      key={col.label}
                      className={cn('px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap', col.field && 'cursor-pointer hover:text-slate-300 select-none')}
                      onClick={() => col.field && handleSort(col.field)}
                    >
                      <span className="flex items-center">
                        {col.label}
                        {col.field && <SortIcon field={col.field} />}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {paginated.map(emp => (
                  <tr key={emp.id} className={cn('hover:bg-slate-800/30 transition-colors', selected.includes(emp.id) && 'bg-indigo-500/5')}>
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selected.includes(emp.id)}
                        onChange={e => setSelected(prev => e.target.checked ? [...prev, emp.id] : prev.filter(s => s !== emp.id))}
                        className="rounded border-slate-600 bg-slate-800 text-indigo-600"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9 flex-shrink-0">
                          <AvatarImage src={emp.personalInfo.avatar} />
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
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm text-slate-300">{emp.employmentInfo.department}</p>
                        <p className="text-xs text-slate-500">{emp.employmentInfo.designation}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={getEmploymentTypeVariant(emp.employmentInfo.employmentType) as 'full-time' | 'part-time' | 'contract' | 'intern'}>
                        {emp.employmentInfo.employmentType}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={getStatusVariant(emp.employmentInfo.status) as 'active' | 'leave' | 'terminated' | 'probation'}>
                        {emp.employmentInfo.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-400">{formatDate(emp.employmentInfo.joinDate)}</td>
                    <td className="px-4 py-3 text-sm font-medium text-slate-300">
                      {formatCurrency(emp.compensation.baseSalary)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Star className={cn('h-3.5 w-3.5', (emp.performanceScore || 0) >= 80 ? 'text-yellow-400 fill-yellow-400' : 'text-slate-600')} />
                        <span className="text-sm text-slate-300">{emp.performanceScore || 'N/A'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon-sm" asChild className="text-slate-400 hover:text-indigo-400">
                          <Link href={`/employees/${emp.id}`}><Eye className="h-4 w-4" /></Link>
                        </Button>
                        <Button variant="ghost" size="icon-sm" asChild className="text-slate-400 hover:text-emerald-400">
                          <Link href={`/employees/${emp.id}/edit`}><Edit className="h-4 w-4" /></Link>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon-sm" className="text-slate-400 hover:text-rose-400">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Employee</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete {emp.personalInfo.fullName}? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDelete(emp.id)}>Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {paginated.length === 0 && (
            <div className="py-16 text-center">
              <Users className="h-12 w-12 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-400 font-medium">No employees found</p>
              <p className="text-slate-500 text-sm mt-1">Try adjusting your search or filters</p>
            </div>
          )}
        </div>
      )}

      {/* Grid view */}
      {view === 'grid' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {paginated.map(emp => (
            <EmployeeCard key={emp.id} employee={emp} onDelete={handleDelete} />
          ))}
          {paginated.length === 0 && (
            <div className="col-span-full py-16 text-center">
              <Users className="h-12 w-12 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-400 font-medium">No employees found</p>
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-slate-400">Page {page} of {totalPages}</p>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
              <ChevronLeft className="h-4 w-4" /> Prev
            </Button>
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const p = Math.max(1, Math.min(totalPages - 4, page - 2)) + i;
              return (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={cn(
                    'h-9 w-9 rounded-xl text-sm font-medium transition-colors',
                    p === page ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:bg-slate-800'
                  )}
                >
                  {p}
                </button>
              );
            })}
            <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
              Next <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function EmployeeCard({ employee: emp, onDelete }: { employee: Employee; onDelete: (id: string) => void }) {
  return (
    <Card className="overflow-hidden card-hover group">
      <CardContent className="p-5">
        <div className="flex flex-col items-center text-center mb-4">
          <Avatar className="h-16 w-16 mb-3">
            <AvatarImage src={emp.personalInfo.avatar} />
            <AvatarFallback className={cn('text-lg font-semibold text-white', getAvatarColor(emp.personalInfo.fullName))}>
              {getInitials(emp.personalInfo.fullName)}
            </AvatarFallback>
          </Avatar>
          <p className="font-semibold text-slate-100 text-sm">{emp.personalInfo.fullName}</p>
          <p className="text-xs text-slate-400 mt-0.5">{emp.employmentInfo.designation}</p>
          <Badge variant={getStatusVariant(emp.employmentInfo.status) as 'active' | 'leave' | 'terminated' | 'probation'} className="mt-2">
            {emp.employmentInfo.status}
          </Badge>
        </div>
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="w-4 flex-shrink-0">🏢</span>
            <span className="truncate">{emp.employmentInfo.department}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 cursor-pointer">
            <Mail className="h-3.5 w-3.5 flex-shrink-0" />
            <span className="truncate">{emp.personalInfo.email}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Phone className="h-3.5 w-3.5 flex-shrink-0" />
            <span>{emp.personalInfo.phone}</span>
          </div>
        </div>
        <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button variant="secondary" size="sm" asChild className="flex-1 text-xs">
            <Link href={`/employees/${emp.id}`}><Eye className="h-3.5 w-3.5" /> View</Link>
          </Button>
          <Button variant="outline" size="icon-sm" asChild>
            <Link href={`/employees/${emp.id}/edit`}><Edit className="h-3.5 w-3.5" /></Link>
          </Button>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline" size="icon-sm" className="text-rose-400 border-rose-500/30 hover:bg-rose-500/15">
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Employee</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete {emp.personalInfo.fullName}?
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => onDelete(emp.id)}>Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </CardContent>
    </Card>
  );
}
