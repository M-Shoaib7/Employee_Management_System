'use client';
import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ChevronLeft, Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { useEmployeeStore } from '@/hooks/use-store';
import { useToast } from '@/contexts/toast-context';

const DEPARTMENTS = ['Engineering', 'Product', 'Design', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Legal', 'Customer Success'];

export default function EditEmployeePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const { getEmployee, updateEmployee } = useEmployeeStore();
  const { success, error } = useToast();
  const [saving, setSaving] = useState(false);

  const employee = getEmployee(id);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    department: '',
    designation: '',
    employmentType: 'Full-time',
    status: 'Active',
    workLocation: 'Office',
    baseSalary: '',
    bonusPercent: '',
    health: true, dental: true, vision: false, life: true, retirement: true,
  });

  useEffect(() => {
    if (employee) {
      setForm({
        fullName: employee.personalInfo.fullName,
        email: employee.personalInfo.email,
        phone: employee.personalInfo.phone,
        department: employee.employmentInfo.department,
        designation: employee.employmentInfo.designation,
        employmentType: employee.employmentInfo.employmentType,
        status: employee.employmentInfo.status,
        workLocation: employee.employmentInfo.workLocation,
        baseSalary: String(employee.compensation.baseSalary),
        bonusPercent: String(employee.compensation.bonusPercent),
        health: employee.compensation.benefits.health,
        dental: employee.compensation.benefits.dental,
        vision: employee.compensation.benefits.vision,
        life: employee.compensation.benefits.life,
        retirement: employee.compensation.benefits.retirement,
      });
    }
  }, [employee]);

  const update = (field: string, value: string | boolean) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSave = async () => {
    if (!employee) return;
    setSaving(true);
    await new Promise(r => setTimeout(r, 600));
    updateEmployee(id, {
      personalInfo: { ...employee.personalInfo, fullName: form.fullName, email: form.email, phone: form.phone },
      employmentInfo: {
        ...employee.employmentInfo,
        department: form.department,
        designation: form.designation,
        employmentType: form.employmentType as 'Full-time' | 'Part-time' | 'Contract' | 'Intern',
        status: form.status as 'Active' | 'On Leave' | 'Terminated' | 'Probation',
        workLocation: form.workLocation as 'Office' | 'Remote' | 'Hybrid',
      },
      compensation: {
        ...employee.compensation,
        baseSalary: parseInt(form.baseSalary) || 0,
        bonusPercent: parseInt(form.bonusPercent) || 0,
        benefits: { health: form.health, dental: form.dental, vision: form.vision, life: form.life, retirement: form.retirement },
      },
    });
    success('Changes saved', `${form.fullName}'s profile has been updated.`);
    setSaving(false);
    router.push(`/employees/${id}`);
  };

  if (!employee) return <div className="p-6 text-center text-slate-400">Employee not found</div>;

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 mb-6">
        <ChevronLeft className="h-4 w-4" /> Back
      </button>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-100">Edit Employee</h1>
        <p className="text-slate-400 mt-1">Update {employee.personalInfo.fullName}&apos;s information</p>
      </div>

      <div className="space-y-6">
        <Card>
          <CardHeader><CardTitle className="text-sm">Personal Information</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Full Name</Label><Input value={form.fullName} onChange={e => update('fullName', e.target.value)} /></div>
              <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={e => update('email', e.target.value)} /></div>
              <div className="space-y-2"><Label>Phone</Label><Input value={form.phone} onChange={e => update('phone', e.target.value)} /></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Employment Details</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Department</Label>
                <Select value={form.department} onValueChange={v => update('department', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>Designation</Label><Input value={form.designation} onChange={e => update('designation', e.target.value)} /></div>
              <div className="space-y-2">
                <Label>Employment Type</Label>
                <Select value={form.employmentType} onValueChange={v => update('employmentType', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Full-time">Full-time</SelectItem>
                    <SelectItem value="Part-time">Part-time</SelectItem>
                    <SelectItem value="Contract">Contract</SelectItem>
                    <SelectItem value="Intern">Intern</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={form.status} onValueChange={v => update('status', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Active">Active</SelectItem>
                    <SelectItem value="On Leave">On Leave</SelectItem>
                    <SelectItem value="Probation">Probation</SelectItem>
                    <SelectItem value="Terminated">Terminated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Work Location</Label>
                <Select value={form.workLocation} onValueChange={v => update('workLocation', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Office">Office</SelectItem>
                    <SelectItem value="Remote">Remote</SelectItem>
                    <SelectItem value="Hybrid">Hybrid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-sm">Compensation</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Base Salary</Label><Input type="number" value={form.baseSalary} onChange={e => update('baseSalary', e.target.value)} /></div>
              <div className="space-y-2"><Label>Bonus %</Label><Input type="number" value={form.bonusPercent} onChange={e => update('bonusPercent', e.target.value)} /></div>
            </div>
            <div className="space-y-3 pt-2">
              <p className="text-sm font-medium text-slate-300">Benefits</p>
              {[
                { id: 'health', label: 'Health Insurance' },
                { id: 'dental', label: 'Dental Insurance' },
                { id: 'vision', label: 'Vision Insurance' },
                { id: 'life', label: 'Life Insurance' },
                { id: 'retirement', label: '401(k)' },
              ].map(b => (
                <div key={b.id} className="flex items-center justify-between">
                  <Label>{b.label}</Label>
                  <Switch checked={form[b.id as keyof typeof form] as boolean} onCheckedChange={v => update(b.id, v)} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => router.back()}>Cancel</Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Saving...</> : <><Save className="h-4 w-4" /> Save Changes</>}
          </Button>
        </div>
      </div>
    </div>
  );
}
