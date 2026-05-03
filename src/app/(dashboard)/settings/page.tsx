'use client';
import React, { useState } from 'react';
import { Save, Building2, Shield, Users, Bell, User, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useSettingsStore } from '@/hooks/use-store';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/contexts/toast-context';

export default function SettingsPage() {
  const { settings, updateSettings } = useSettingsStore();
  const { user } = useAuth();
  const { success } = useToast();

  const [companyForm, setCompanyForm] = useState(settings);
  const [notifications, setNotifications] = useState({
    newEmployee: true, leaveRequest: true, payrollProcessed: true, performanceReview: false, announcement: true,
  });

  const handleSaveCompany = () => {
    updateSettings(companyForm);
    success('Settings saved', 'Company settings have been updated.');
  };

  const DEPARTMENTS = ['Engineering', 'Product', 'Design', 'Marketing', 'Sales', 'HR', 'Finance', 'Operations', 'Legal', 'Customer Success'];
  const ROLES = ['Software Engineer', 'Senior Software Engineer', 'Product Manager', 'Designer', 'HR Specialist', 'Finance Analyst', 'Operations Manager', 'Sales Representative'];

  return (
    <div className="p-4 md:p-6 max-w-4xl mx-auto">
      <Tabs defaultValue="company">
        <TabsList className="mb-6">
          <TabsTrigger value="company"><Building2 className="h-3.5 w-3.5" /> Company</TabsTrigger>
          <TabsTrigger value="policies"><Shield className="h-3.5 w-3.5" /> HR Policies</TabsTrigger>
          <TabsTrigger value="departments"><Users className="h-3.5 w-3.5" /> Departments</TabsTrigger>
          <TabsTrigger value="notifications"><Bell className="h-3.5 w-3.5" /> Notifications</TabsTrigger>
          <TabsTrigger value="account"><User className="h-3.5 w-3.5" /> Account</TabsTrigger>
        </TabsList>

        {/* Company Tab */}
        <TabsContent value="company">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Company Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="sm:col-span-2 space-y-2">
                  <Label>Company Name</Label>
                  <Input value={companyForm.name} onChange={e => setCompanyForm(p => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="sm:col-span-2 space-y-2">
                  <Label>Company Address</Label>
                  <Input value={companyForm.address} onChange={e => setCompanyForm(p => ({ ...p, address: e.target.value }))} />
                </div>
                <div className="space-y-2">
                  <Label>Timezone</Label>
                  <Select value={companyForm.timezone} onValueChange={v => setCompanyForm(p => ({ ...p, timezone: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['UTC-8', 'UTC-5', 'UTC+0', 'UTC+1', 'UTC+5', 'UTC+5:30', 'UTC+8'].map(tz => <SelectItem key={tz} value={tz}>{tz}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Default Currency</Label>
                  <Select value={companyForm.currency} onValueChange={v => setCompanyForm(p => ({ ...p, currency: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['USD', 'EUR', 'GBP', 'PKR', 'AED'].map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Fiscal Year Start</Label>
                  <Select value={companyForm.fiscalYearStart} onValueChange={v => setCompanyForm(p => ({ ...p, fiscalYearStart: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {['January', 'April', 'July', 'October'].map(m => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={handleSaveCompany}><Save className="h-4 w-4" /> Save Changes</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Policies Tab */}
        <TabsContent value="policies">
          <Card>
            <CardHeader><CardTitle className="text-sm">HR Policies</CardTitle></CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <Label>Probation Period (days)</Label>
                  <Input type="number" value={companyForm.probationPeriod} onChange={e => setCompanyForm(p => ({ ...p, probationPeriod: parseInt(e.target.value) }))} />
                </div>
                <div className="space-y-2">
                  <Label>Notice Period (days)</Label>
                  <Input type="number" value={companyForm.noticePeriod} onChange={e => setCompanyForm(p => ({ ...p, noticePeriod: parseInt(e.target.value) }))} />
                </div>
                <div className="space-y-2">
                  <Label>Working Hours per Day</Label>
                  <Input type="number" value={companyForm.workingHours} onChange={e => setCompanyForm(p => ({ ...p, workingHours: parseInt(e.target.value) }))} />
                </div>
              </div>
              <div className="border-t border-slate-800 pt-5">
                <p className="text-sm font-semibold text-slate-300 mb-4">Leave Entitlements (Days/Year)</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  {[
                    { label: 'Annual Leave', defaultVal: 21 },
                    { label: 'Sick Leave', defaultVal: 10 },
                    { label: 'Casual Leave', defaultVal: 7 },
                    { label: 'Maternity Leave', defaultVal: 90 },
                    { label: 'Paternity Leave', defaultVal: 14 },
                    { label: 'Unpaid Leave', defaultVal: 30 },
                  ].map(lt => (
                    <div key={lt.label} className="space-y-2">
                      <Label className="text-xs">{lt.label}</Label>
                      <Input type="number" defaultValue={lt.defaultVal} className="h-9" />
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={() => success('Policies saved', 'HR policies updated.')}><Save className="h-4 w-4" /> Save Policies</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Departments Tab */}
        <TabsContent value="departments">
          <Card>
            <CardHeader><CardTitle className="text-sm">Departments & Roles</CardTitle></CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm font-medium text-slate-300 mb-3">Departments</p>
                  <div className="space-y-2">
                    {DEPARTMENTS.map(d => (
                      <div key={d} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/40 border border-slate-800 text-sm text-slate-300">
                        <span>{d}</span>
                        <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-300 mb-3">Job Roles</p>
                  <div className="space-y-2">
                    {ROLES.map(r => (
                      <div key={r} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/40 border border-slate-800 text-sm text-slate-300">
                        <span>{r}</span>
                        <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications">
          <Card>
            <CardHeader><CardTitle className="text-sm">Notification Preferences</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { key: 'newEmployee', label: 'New Employee Added', desc: 'Get notified when a new employee is added' },
                  { key: 'leaveRequest', label: 'Leave Request', desc: 'New leave requests requiring approval' },
                  { key: 'payrollProcessed', label: 'Payroll Processed', desc: 'When payroll has been successfully processed' },
                  { key: 'performanceReview', label: 'Performance Review Due', desc: 'Upcoming performance reviews reminder' },
                  { key: 'announcement', label: 'New Announcement', desc: 'When a new announcement is published' },
                ].map(notif => (
                  <div key={notif.key} className="flex items-center justify-between p-4 rounded-xl bg-slate-800/30 border border-slate-800">
                    <div>
                      <p className="text-sm font-medium text-slate-200">{notif.label}</p>
                      <p className="text-xs text-slate-500">{notif.desc}</p>
                    </div>
                    <Switch
                      checked={notifications[notif.key as keyof typeof notifications]}
                      onCheckedChange={v => setNotifications(p => ({ ...p, [notif.key]: v }))}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-6 flex justify-end">
                <Button onClick={() => success('Notifications saved')}><Save className="h-4 w-4" /> Save Preferences</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Account Tab */}
        <TabsContent value="account">
          <Card>
            <CardHeader><CardTitle className="text-sm">Account Settings</CardTitle></CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-800/40 border border-slate-800">
                <div className="h-16 w-16 rounded-full bg-indigo-600 flex items-center justify-center text-2xl font-bold text-white shrink-0">
                  {user?.name.charAt(0) || 'A'}
                </div>
                <div>
                  <p className="font-semibold text-slate-100">{user?.name || 'Alex Morgan'}</p>
                  <p className="text-sm text-slate-400">{user?.email || 'admin@empirehr.com'}</p>
                  <p className="text-xs text-indigo-400 mt-0.5">{user?.role || 'HR Administrator'}</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Display Name</Label>
                  <Input defaultValue={user?.name || 'Alex Morgan'} />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input defaultValue={user?.email || 'admin@empirehr.com'} type="email" />
                </div>
              </div>
              <div className="border-t border-slate-800 pt-5">
                <p className="text-sm font-semibold text-slate-300 mb-4">Change Password</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Current Password</Label>
                    <Input type="password" placeholder="••••••••" />
                  </div>
                  <div className="space-y-2">
                    <Label>New Password</Label>
                    <Input type="password" placeholder="••••••••" />
                  </div>
                </div>
              </div>
              <div className="flex justify-end">
                <Button onClick={() => success('Account updated', 'Your profile has been saved.')}><Save className="h-4 w-4" /> Save Account</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
