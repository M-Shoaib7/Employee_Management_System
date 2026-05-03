'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Check, User, Briefcase, DollarSign, FileText, ChevronLeft, ChevronRight, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useEmployeeStore } from '@/hooks/use-store';
import { useToast } from '@/contexts/toast-context';
import { generateEmployeeId, generateWorkEmail, calculateProbationEndDate } from '@/lib/utils';
import { Employee } from '@/lib/types';
import { cn } from '@/lib/utils';

const STEPS = [
  { id: 1, label: 'Personal Info', icon: User },
  { id: 2, label: 'Employment', icon: Briefcase },
  { id: 3, label: 'Compensation', icon: DollarSign },
  { id: 4, label: 'Review', icon: FileText },
];

const DEPARTMENTS = ['Engineering', 'Product', 'Design', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Legal', 'Customer Success'];
const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'];

const defaultForm = {
  fullName: '',
  email: '',
  phone: '',
  dateOfBirth: '',
  gender: 'Male' as 'Male' | 'Female' | 'Other',
  bloodGroup: 'O+',
  street: '',
  city: '',
  state: '',
  country: '',
  zip: '',
  emergencyName: '',
  emergencyRelation: '',
  emergencyPhone: '',
  nationalId: '',
  department: '',
  designation: '',
  employmentType: 'Full-time' as 'Full-time' | 'Part-time' | 'Contract' | 'Intern',
  workLocation: 'Office' as 'Office' | 'Remote' | 'Hybrid',
  joinDate: new Date().toISOString().split('T')[0],
  baseSalary: '',
  currency: 'USD',
  payFrequency: 'Monthly' as 'Monthly' | 'Bi-weekly' | 'Weekly',
  bonusPercent: '10',
  health: true,
  dental: true,
  vision: false,
  life: true,
  retirement: true,
  bankName: '',
  accountNumber: '',
  routingNumber: '',
};

export default function NewEmployeePage() {
  const router = useRouter();
  const { addEmployee, employees } = useEmployeeStore();
  const { success, error } = useToast();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(defaultForm);

  const update = (field: keyof typeof defaultForm, value: string | boolean) => {
    setForm(prev => {
      const updated = { ...prev, [field]: value };
      if (field === 'fullName' && typeof value === 'string') {
        // Auto-generate work email
      }
      if (field === 'joinDate' && typeof value === 'string') {
        // Auto-calculate probation end
      }
      return updated;
    });
  };

  const employeeId = generateEmployeeId();
  const workEmail = form.fullName ? generateWorkEmail(form.fullName) : '';
  const probationEnd = form.joinDate ? calculateProbationEndDate(form.joinDate) : '';

  const handleSubmit = async () => {
    if (!form.fullName || !form.department || !form.designation || !form.joinDate || !form.baseSalary) {
      error('Missing required fields', 'Please fill in all required fields.');
      return;
    }
    setSaving(true);
    await new Promise(r => setTimeout(r, 800));

    const newEmployee: Employee = {
      id: employeeId,
      personalInfo: {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone,
        dateOfBirth: form.dateOfBirth,
        gender: form.gender,
        bloodGroup: form.bloodGroup,
        address: { street: form.street, city: form.city, state: form.state, country: form.country, zip: form.zip },
        emergencyContact: { name: form.emergencyName, relation: form.emergencyRelation, phone: form.emergencyPhone },
        nationalId: form.nationalId,
      },
      employmentInfo: {
        workEmail,
        department: form.department,
        designation: form.designation,
        employmentType: form.employmentType,
        status: 'Active',
        workLocation: form.workLocation,
        joinDate: form.joinDate,
        probationEndDate: probationEnd,
      },
      compensation: {
        baseSalary: parseInt(form.baseSalary) || 0,
        currency: form.currency,
        payFrequency: form.payFrequency,
        benefits: { health: form.health, dental: form.dental, vision: form.vision, life: form.life, retirement: form.retirement },
        bonusPercent: parseInt(form.bonusPercent) || 0,
      },
      documents: [],
      performanceScore: 75,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    addEmployee(newEmployee);
    success('Employee added!', `${form.fullName} has been added successfully.`);
    setSaving(false);
    router.push(`/employees/${newEmployee.id}`);
  };

  return (
    <div className="p-4 md:p-6 max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 mb-4">
          <ChevronLeft className="h-4 w-4" /> Back to Employees
        </button>
        <h1 className="text-2xl font-bold text-slate-100">Add New Employee</h1>
        <p className="text-slate-400 mt-1">Fill in the details to add a new team member</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center mb-8">
        {STEPS.map((s, i) => {
          const Icon = s.icon;
          const isActive = step === s.id;
          const isCompleted = step > s.id;
          return (
            <React.Fragment key={s.id}>
              <div className="flex flex-col items-center">
                <button
                  onClick={() => isCompleted && setStep(s.id)}
                  className={cn(
                    'h-10 w-10 rounded-full flex items-center justify-center transition-all duration-200',
                    isActive ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30 scale-110' :
                    isCompleted ? 'bg-emerald-600 text-white cursor-pointer' :
                    'bg-slate-800 text-slate-500'
                  )}
                >
                  {isCompleted ? <Check className="h-4.5 w-4.5" /> : <Icon className="h-4 w-4" />}
                </button>
                <span className={cn('text-xs mt-1.5 font-medium whitespace-nowrap', isActive ? 'text-indigo-400' : isCompleted ? 'text-emerald-400' : 'text-slate-600')}>
                  {s.label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={cn('flex-1 h-0.5 mx-2 rounded transition-colors', isCompleted ? 'bg-emerald-600' : 'bg-slate-800')} />
              )}
            </React.Fragment>
          );
        })}
      </div>

      {/* Step content */}
      <Card>
        <CardHeader>
          <CardTitle>{STEPS[step - 1].label}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {step === 1 && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <Label>Full Name <span className="text-rose-400">*</span></Label>
                  <Input value={form.fullName} onChange={e => update('fullName', e.target.value)} placeholder="John Smith" />
                </div>
                <div className="space-y-2">
                  <Label>Date of Birth</Label>
                  <Input type="date" value={form.dateOfBirth} onChange={e => update('dateOfBirth', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Gender</Label>
                  <Select value={form.gender} onValueChange={v => update('gender', v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Blood Group</Label>
                  <Select value={form.bloodGroup} onValueChange={v => update('bloodGroup', v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {BLOOD_GROUPS.map(bg => <SelectItem key={bg} value={bg}>{bg}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Personal Email</Label>
                  <Input type="email" value={form.email} onChange={e => update('email', e.target.value)} placeholder="john@email.com" />
                </div>
                <div className="space-y-2">
                  <Label>Personal Phone</Label>
                  <Input value={form.phone} onChange={e => update('phone', e.target.value)} placeholder="+1 234 567 8900" />
                </div>
                <div className="space-y-2">
                  <Label>National ID / Passport</Label>
                  <Input value={form.nationalId} onChange={e => update('nationalId', e.target.value)} placeholder="ID-12345" />
                </div>
              </div>

              <div className="border-t border-slate-800 pt-5">
                <p className="text-sm font-semibold text-slate-300 mb-4">Address</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2 space-y-2">
                    <Label>Street Address</Label>
                    <Input value={form.street} onChange={e => update('street', e.target.value)} placeholder="123 Main Street" />
                  </div>
                  <div className="space-y-2">
                    <Label>City</Label>
                    <Input value={form.city} onChange={e => update('city', e.target.value)} placeholder="New York" />
                  </div>
                  <div className="space-y-2">
                    <Label>State / Province</Label>
                    <Input value={form.state} onChange={e => update('state', e.target.value)} placeholder="NY" />
                  </div>
                  <div className="space-y-2">
                    <Label>Country</Label>
                    <Input value={form.country} onChange={e => update('country', e.target.value)} placeholder="United States" />
                  </div>
                  <div className="space-y-2">
                    <Label>ZIP / Postal Code</Label>
                    <Input value={form.zip} onChange={e => update('zip', e.target.value)} placeholder="10001" />
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-800 pt-5">
                <p className="text-sm font-semibold text-slate-300 mb-4">Emergency Contact</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Contact Name</Label>
                    <Input value={form.emergencyName} onChange={e => update('emergencyName', e.target.value)} placeholder="Jane Smith" />
                  </div>
                  <div className="space-y-2">
                    <Label>Relation</Label>
                    <Input value={form.emergencyRelation} onChange={e => update('emergencyRelation', e.target.value)} placeholder="Spouse" />
                  </div>
                  <div className="space-y-2">
                    <Label>Phone</Label>
                    <Input value={form.emergencyPhone} onChange={e => update('emergencyPhone', e.target.value)} placeholder="+1 234 567 8901" />
                  </div>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <Label>Employee ID</Label>
                  <Input value={employeeId} readOnly className="font-mono bg-slate-800/80 text-indigo-300" />
                </div>
                <div className="space-y-2">
                  <Label>Work Email</Label>
                  <Input value={workEmail} readOnly className="bg-slate-800/80 text-slate-400" />
                </div>
                <div className="space-y-2">
                  <Label>Department <span className="text-rose-400">*</span></Label>
                  <Select value={form.department} onValueChange={v => update('department', v)}>
                    <SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger>
                    <SelectContent>
                      {DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Job Title / Designation <span className="text-rose-400">*</span></Label>
                  <Input value={form.designation} onChange={e => update('designation', e.target.value)} placeholder="Software Engineer" />
                </div>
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
                <div className="space-y-2">
                  <Label>Join Date <span className="text-rose-400">*</span></Label>
                  <Input type="date" value={form.joinDate} onChange={e => update('joinDate', e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Probation End Date</Label>
                  <Input value={probationEnd} readOnly className="bg-slate-800/80 text-slate-400" />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <Label>Base Salary (Annual) <span className="text-rose-400">*</span></Label>
                  <div className="flex gap-2">
                    <Select value={form.currency} onValueChange={v => update('currency', v)}>
                      <SelectTrigger className="w-24"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="PKR">PKR</SelectItem>
                        <SelectItem value="GBP">GBP</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                        <SelectItem value="AED">AED</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input type="number" value={form.baseSalary} onChange={e => update('baseSalary', e.target.value)} placeholder="75000" className="flex-1" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Pay Frequency</Label>
                  <Select value={form.payFrequency} onValueChange={v => update('payFrequency', v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Monthly">Monthly</SelectItem>
                      <SelectItem value="Bi-weekly">Bi-weekly</SelectItem>
                      <SelectItem value="Weekly">Weekly</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Bonus (% of salary)</Label>
                  <Input type="number" value={form.bonusPercent} onChange={e => update('bonusPercent', e.target.value)} placeholder="10" min="0" max="100" />
                </div>
              </div>

              <div className="border-t border-slate-800 pt-5">
                <p className="text-sm font-semibold text-slate-300 mb-4">Benefits Enrollment</p>
                <div className="space-y-3">
                  {[
                    { id: 'health', label: 'Health Insurance', desc: 'Comprehensive medical coverage' },
                    { id: 'dental', label: 'Dental Insurance', desc: 'Dental care and procedures' },
                    { id: 'vision', label: 'Vision Insurance', desc: 'Eye care and glasses' },
                    { id: 'life', label: 'Life Insurance', desc: 'Term life coverage' },
                    { id: 'retirement', label: '401(k) / Retirement', desc: 'Company match up to 4%' },
                  ].map(benefit => (
                    <div key={benefit.id} className="flex items-center justify-between p-3 rounded-xl bg-slate-800/40 border border-slate-800">
                      <div>
                        <p className="text-sm font-medium text-slate-200">{benefit.label}</p>
                        <p className="text-xs text-slate-500">{benefit.desc}</p>
                      </div>
                      <Switch
                        checked={form[benefit.id as keyof typeof form] as boolean}
                        onCheckedChange={v => update(benefit.id as keyof typeof defaultForm, v)}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-800 pt-5">
                <p className="text-sm font-semibold text-slate-300 mb-4">Bank Details</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Bank Name</Label>
                    <Input value={form.bankName} onChange={e => update('bankName', e.target.value)} placeholder="Chase Bank" />
                  </div>
                  <div className="space-y-2">
                    <Label>Account Number</Label>
                    <Input value={form.accountNumber} onChange={e => update('accountNumber', e.target.value)} placeholder="****1234" className="font-mono" />
                  </div>
                  <div className="space-y-2">
                    <Label>Routing Number</Label>
                    <Input value={form.routingNumber} onChange={e => update('routingNumber', e.target.value)} placeholder="021000021" className="font-mono" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20">
                <p className="text-sm text-emerald-400 font-medium">✓ Ready to create employee profile</p>
                <p className="text-xs text-slate-500 mt-1">Review the details below before submitting</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Personal</p>
                  {[
                    { label: 'Name', value: form.fullName },
                    { label: 'Email', value: form.email },
                    { label: 'Phone', value: form.phone },
                    { label: 'DOB', value: form.dateOfBirth },
                    { label: 'Gender', value: form.gender },
                    { label: 'National ID', value: form.nationalId },
                  ].map(item => (
                    <div key={item.label} className="flex justify-between text-sm">
                      <span className="text-slate-500">{item.label}</span>
                      <span className="text-slate-300 font-medium text-right">{item.value || '—'}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Employment</p>
                  {[
                    { label: 'Employee ID', value: employeeId },
                    { label: 'Department', value: form.department },
                    { label: 'Designation', value: form.designation },
                    { label: 'Type', value: form.employmentType },
                    { label: 'Location', value: form.workLocation },
                    { label: 'Join Date', value: form.joinDate },
                  ].map(item => (
                    <div key={item.label} className="flex justify-between text-sm">
                      <span className="text-slate-500">{item.label}</span>
                      <span className={cn('font-medium text-right', item.label === 'Employee ID' ? 'font-mono text-indigo-400' : 'text-slate-300')}>{item.value || '—'}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Compensation</p>
                  {[
                    { label: 'Base Salary', value: form.baseSalary ? `${form.currency} ${parseInt(form.baseSalary).toLocaleString()}` : '—' },
                    { label: 'Pay Frequency', value: form.payFrequency },
                    { label: 'Bonus', value: `${form.bonusPercent}%` },
                  ].map(item => (
                    <div key={item.label} className="flex justify-between text-sm">
                      <span className="text-slate-500">{item.label}</span>
                      <span className="text-slate-300 font-medium">{item.value}</span>
                    </div>
                  ))}
                </div>
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Benefits</p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { key: 'health', label: 'Health' },
                      { key: 'dental', label: 'Dental' },
                      { key: 'vision', label: 'Vision' },
                      { key: 'life', label: 'Life' },
                      { key: 'retirement', label: '401(k)' },
                    ].filter(b => form[b.key as keyof typeof form]).map(b => (
                      <span key={b.key} className="text-xs px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/20">
                        ✓ {b.label}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-6">
        <Button
          variant="outline"
          onClick={() => step > 1 ? setStep(s => s - 1) : router.back()}
        >
          <ChevronLeft className="h-4 w-4" /> {step > 1 ? 'Previous' : 'Cancel'}
        </Button>

        {step < 4 ? (
          <Button onClick={() => setStep(s => s + 1)}>
            Next <ChevronRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} disabled={saving} className="min-w-[160px]">
            {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Creating...</> : <><Check className="h-4 w-4" /> Create Employee</>}
          </Button>
        )}
      </div>
    </div>
  );
}
