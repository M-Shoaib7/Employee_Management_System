'use client';
import React, { useMemo } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ChevronLeft, Edit, Mail, Phone, MapPin, Calendar, Briefcase, Star,
  CheckCircle, XCircle, Clock, FileText, AlertCircle, TrendingUp,
  DollarSign, Heart, Users, Building2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import {
  RadarChart, PolarGrid, PolarAngleAxis, Radar, ResponsiveContainer,
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts';
import { useEmployeeStore, useAttendanceStore, useLeaveStore, usePerformanceStore, usePayrollStore } from '@/hooks/use-store';
import { formatCurrency, formatDate, formatRelativeTime, getInitials, getAvatarColor, getPerformanceLabel, getPerformanceColor } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';

function InfoRow({ label, value, mono = false }: { label: string; value: string | React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-start justify-between py-2.5 border-b border-slate-800/50 last:border-0">
      <span className="text-xs text-slate-500 w-32 flex-shrink-0 pt-0.5">{label}</span>
      <span className={cn('text-sm text-slate-300 text-right flex-1', mono && 'font-mono text-indigo-300')}>{value}</span>
    </div>
  );
}

export default function EmployeeProfilePage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { getEmployee } = useEmployeeStore();
  const { getEmployeeAttendance } = useAttendanceStore();
  const { getEmployeeLeaves, getEmployeeBalance } = useLeaveStore();
  const { getEmployeeReviews } = usePerformanceStore();
  const { getEmployeePayroll } = usePayrollStore();

  const employee = getEmployee(id);
  const attendance = getEmployeeAttendance(id);
  const leaves = getEmployeeLeaves(id);
  const leaveBalance = getEmployeeBalance(id);
  const reviews = getEmployeeReviews(id);
  const payroll = getEmployeePayroll(id);

  const attendanceStats = useMemo(() => {
    const present = attendance.filter(a => a.status === 'Present').length;
    const absent = attendance.filter(a => a.status === 'Absent').length;
    const late = attendance.filter(a => a.status === 'Late').length;
    const halfDay = attendance.filter(a => a.status === 'Half Day').length;
    return { present, absent, late, halfDay };
  }, [attendance]);

  const latestReview = reviews.find(r => r.status === 'Completed');

  const radarData = latestReview ? [
    { subject: 'Communication', value: latestReview.scores.communication * 10 },
    { subject: 'Technical', value: latestReview.scores.technical * 10 },
    { subject: 'Leadership', value: latestReview.scores.leadership * 10 },
    { subject: 'Teamwork', value: latestReview.scores.teamwork * 10 },
    { subject: 'Punctuality', value: latestReview.scores.punctuality * 10 },
  ] : [];

  const performanceTrend = reviews.filter(r => r.status === 'Completed').slice(0, 6).map(r => ({
    quarter: `${r.quarter} ${r.year}`,
    score: r.overallScore,
  })).reverse();

  if (!employee) {
    return (
      <div className="p-6 text-center">
        <AlertCircle className="h-12 w-12 text-slate-600 mx-auto mb-3" />
        <p className="text-slate-400">Employee not found</p>
        <Button variant="outline" className="mt-4" onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  const { personalInfo, employmentInfo, compensation } = employee;
  const perf = employee.performanceScore || 0;

  return (
    <div className="p-4 md:p-6 max-w-[1400px] mx-auto">
      {/* Back */}
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 mb-6">
        <ChevronLeft className="h-4 w-4" /> Back to Employees
      </button>

      {/* Profile Header */}
      <Card className="mb-6">
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="relative">
              <Avatar className="h-20 w-20">
                <AvatarFallback className={cn('text-2xl font-bold text-white', getAvatarColor(personalInfo.fullName))}>
                  {getInitials(personalInfo.fullName)}
                </AvatarFallback>
              </Avatar>
              <span className={cn(
                'absolute bottom-1 right-1 h-3.5 w-3.5 rounded-full border-2 border-slate-900',
                employmentInfo.status === 'Active' ? 'bg-emerald-500' : 'bg-slate-600'
              )} />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <h1 className="text-2xl font-bold text-slate-100">{personalInfo.fullName}</h1>
                <Badge variant={employmentInfo.status === 'Active' ? 'active' : employmentInfo.status === 'On Leave' ? 'leave' : employmentInfo.status === 'Terminated' ? 'terminated' : 'probation'}>
                  {employmentInfo.status}
                </Badge>
              </div>
              <p className="text-slate-400">{employmentInfo.designation}</p>
              <div className="flex flex-wrap items-center gap-4 mt-3 text-sm text-slate-500">
                <span className="flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" /> {employmentInfo.department}</span>
                <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> {personalInfo.email}</span>
                <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" /> {personalInfo.phone}</span>
                <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> Joined {formatDate(employmentInfo.joinDate)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <Button variant="outline" size="sm" asChild>
                <Link href={`/employees/${id}/edit`}><Edit className="h-4 w-4" /> Edit</Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="overview">
        <TabsList className="flex-wrap h-auto gap-1 mb-6">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="attendance">Attendance</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="leave">Leave</TabsTrigger>
          <TabsTrigger value="payroll">Payroll</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader><CardTitle className="text-sm">Personal Information</CardTitle></CardHeader>
              <CardContent>
                <InfoRow label="Full Name" value={personalInfo.fullName} />
                <InfoRow label="Date of Birth" value={personalInfo.dateOfBirth ? formatDate(personalInfo.dateOfBirth) : '—'} />
                <InfoRow label="Gender" value={personalInfo.gender} />
                <InfoRow label="Blood Group" value={personalInfo.bloodGroup} />
                <InfoRow label="National ID" value={personalInfo.nationalId || '—'} mono />
                <InfoRow label="Email" value={personalInfo.email} />
                <InfoRow label="Phone" value={personalInfo.phone} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-sm">Employment Details</CardTitle></CardHeader>
              <CardContent>
                <InfoRow label="Employee ID" value={<span className="font-mono text-indigo-300">{employee.id}</span>} />
                <InfoRow label="Department" value={employmentInfo.department} />
                <InfoRow label="Designation" value={employmentInfo.designation} />
                <InfoRow label="Type" value={employmentInfo.employmentType} />
                <InfoRow label="Work Location" value={employmentInfo.workLocation} />
                <InfoRow label="Join Date" value={formatDate(employmentInfo.joinDate)} />
                <InfoRow label="Work Email" value={employmentInfo.workEmail} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-sm">Compensation</CardTitle></CardHeader>
              <CardContent>
                <InfoRow label="Base Salary" value={formatCurrency(compensation.baseSalary, compensation.currency)} />
                <InfoRow label="Pay Frequency" value={compensation.payFrequency} />
                <InfoRow label="Bonus" value={`${compensation.bonusPercent}% of salary`} />
                <div className="mt-4">
                  <p className="text-xs text-slate-500 mb-3">Benefits</p>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { key: 'health', label: 'Health' },
                      { key: 'dental', label: 'Dental' },
                      { key: 'vision', label: 'Vision' },
                      { key: 'life', label: 'Life' },
                      { key: 'retirement', label: '401(k)' },
                    ].map(b => (
                      <div key={b.key} className={cn(
                        'flex items-center gap-1.5 text-xs px-2 py-1.5 rounded-lg',
                        compensation.benefits[b.key as keyof typeof compensation.benefits]
                          ? 'bg-emerald-500/10 text-emerald-400'
                          : 'bg-slate-800/50 text-slate-600'
                      )}>
                        {compensation.benefits[b.key as keyof typeof compensation.benefits]
                          ? <CheckCircle className="h-3 w-3" />
                          : <XCircle className="h-3 w-3" />}
                        {b.label}
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-sm">Address</CardTitle></CardHeader>
              <CardContent>
                <div className="flex items-start gap-3">
                  <MapPin className="h-4 w-4 text-slate-500 mt-0.5 flex-shrink-0" />
                  <div className="text-sm text-slate-300">
                    <p>{personalInfo.address.street}</p>
                    <p>{personalInfo.address.city}, {personalInfo.address.state}</p>
                    <p>{personalInfo.address.country} {personalInfo.address.zip}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-sm">Emergency Contact</CardTitle></CardHeader>
              <CardContent>
                <InfoRow label="Name" value={personalInfo.emergencyContact.name || '—'} />
                <InfoRow label="Relation" value={personalInfo.emergencyContact.relation || '—'} />
                <InfoRow label="Phone" value={personalInfo.emergencyContact.phone || '—'} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-sm">Performance Summary</CardTitle></CardHeader>
              <CardContent>
                <div className="text-center py-4">
                  <div className={cn('text-5xl font-bold mb-2', getPerformanceColor(perf))}>{perf}</div>
                  <p className={cn('text-sm font-medium', getPerformanceColor(perf))}>{getPerformanceLabel(perf)}</p>
                  <p className="text-xs text-slate-500 mt-1">Overall performance score</p>
                </div>
                <Progress value={perf} className="mt-2" indicatorClassName={perf >= 80 ? 'bg-emerald-500' : perf >= 60 ? 'bg-yellow-500' : 'bg-rose-500'} />
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Attendance Tab */}
        <TabsContent value="attendance">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: 'Present Days', value: attendanceStats.present, icon: CheckCircle, color: 'text-emerald-400', bg: 'bg-emerald-500/15' },
              { label: 'Absent Days', value: attendanceStats.absent, icon: XCircle, color: 'text-rose-400', bg: 'bg-rose-500/15' },
              { label: 'Late Arrivals', value: attendanceStats.late, icon: Clock, color: 'text-amber-400', bg: 'bg-amber-500/15' },
              { label: 'Half Days', value: attendanceStats.halfDay, icon: AlertCircle, color: 'text-blue-400', bg: 'bg-blue-500/15' },
            ].map(stat => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="p-4 rounded-2xl border border-slate-800 bg-slate-900/50">
                  <div className={cn('h-9 w-9 rounded-xl flex items-center justify-center mb-3', stat.bg)}>
                    <Icon className={cn('h-4.5 w-4.5', stat.color)} />
                  </div>
                  <p className="text-2xl font-bold text-slate-100">{stat.value}</p>
                  <p className="text-xs text-slate-400">{stat.label}</p>
                </div>
              );
            })}
          </div>

          <Card>
            <CardHeader><CardTitle className="text-sm">Attendance Log</CardTitle></CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-800">
                      <th className="text-left py-2.5 px-3 text-xs text-slate-500 font-semibold uppercase">Date</th>
                      <th className="text-left py-2.5 px-3 text-xs text-slate-500 font-semibold uppercase">Check In</th>
                      <th className="text-left py-2.5 px-3 text-xs text-slate-500 font-semibold uppercase">Check Out</th>
                      <th className="text-left py-2.5 px-3 text-xs text-slate-500 font-semibold uppercase">Hours</th>
                      <th className="text-left py-2.5 px-3 text-xs text-slate-500 font-semibold uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendance.slice(0, 20).map(rec => (
                      <tr key={rec.id} className="border-b border-slate-800/50 hover:bg-slate-800/20">
                        <td className="py-2.5 px-3 text-slate-300">{formatDate(rec.date)}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-400">{rec.checkIn || '—'}</td>
                        <td className="py-2.5 px-3 font-mono text-slate-400">{rec.checkOut || '—'}</td>
                        <td className="py-2.5 px-3 text-slate-400">{rec.hoursWorked ? `${rec.hoursWorked}h` : '—'}</td>
                        <td className="py-2.5 px-3">
                          <span className={cn(
                            'text-xs px-2 py-0.5 rounded-full font-medium',
                            rec.status === 'Present' ? 'bg-emerald-500/15 text-emerald-400' :
                            rec.status === 'Absent' ? 'bg-rose-500/15 text-rose-400' :
                            rec.status === 'Late' ? 'bg-amber-500/15 text-amber-400' :
                            rec.status === 'Half Day' ? 'bg-blue-500/15 text-blue-400' :
                            'bg-slate-700 text-slate-400'
                          )}>
                            {rec.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader><CardTitle className="text-sm">Skills Radar</CardTitle></CardHeader>
              <CardContent>
                {radarData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#1e293b" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#64748b', fontSize: 11 }} />
                      <Radar dataKey="value" stroke="#6366f1" fill="#6366f1" fillOpacity={0.2} dot={{ fill: '#6366f1', r: 4 }} />
                    </RadarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[250px] flex items-center justify-center text-slate-500">No review data</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-sm">Performance Trend</CardTitle></CardHeader>
              <CardContent>
                {performanceTrend.length > 0 ? (
                  <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={performanceTrend} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="quarter" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                      <Tooltip content={({ active, payload }) => active && payload?.length ? (
                        <div className="bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs">
                          <p className="text-indigo-400 font-semibold">Score: {payload[0].value}</p>
                        </div>
                      ) : null} />
                      <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2.5} dot={{ fill: '#6366f1', r: 4 }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-[250px] flex items-center justify-center text-slate-500">No trend data</div>
                )}
              </CardContent>
            </Card>

            {latestReview && (
              <Card className="lg:col-span-2">
                <CardHeader><CardTitle className="text-sm">Latest Review — {latestReview.quarter} {latestReview.year}</CardTitle></CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                    {Object.entries(latestReview.scores).map(([key, val]) => (
                      <div key={key} className="text-center">
                        <p className="text-2xl font-bold text-indigo-400">{val}/10</p>
                        <p className="text-xs text-slate-500 mt-1 capitalize">{key}</p>
                        <Progress value={val * 10} className="mt-2 h-1" />
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800">
                      <p className="text-xs text-slate-500 mb-2 font-medium">FEEDBACK</p>
                      <p className="text-sm text-slate-300">{latestReview.feedback}</p>
                    </div>
                    <div className="p-4 rounded-xl bg-slate-800/40 border border-slate-800">
                      <p className="text-xs text-slate-500 mb-2 font-medium">GOALS FOR NEXT QUARTER</p>
                      <p className="text-sm text-slate-300">{latestReview.goals}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Leave Tab */}
        <TabsContent value="leave">
          {leaveBalance && (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
              {[
                { label: 'Annual', key: 'annual', color: 'text-indigo-400', bg: 'bg-indigo-500/15', bar: 'bg-indigo-500' },
                { label: 'Sick', key: 'sick', color: 'text-rose-400', bg: 'bg-rose-500/15', bar: 'bg-rose-500' },
                { label: 'Casual', key: 'casual', color: 'text-amber-400', bg: 'bg-amber-500/15', bar: 'bg-amber-500' },
              ].map(type => {
                const balance = leaveBalance[type.key as keyof typeof leaveBalance] as { total: number; used: number };
                const remaining = balance.total - balance.used;
                return (
                  <div key={type.key} className="p-4 rounded-2xl border border-slate-800 bg-slate-900/50">
                    <div className={cn('h-9 w-9 rounded-xl flex items-center justify-center mb-3', type.bg)}>
                      <Calendar className={cn('h-4.5 w-4.5', type.color)} />
                    </div>
                    <p className="text-sm font-medium text-slate-200">{type.label} Leave</p>
                    <div className="flex items-baseline gap-1 mt-1">
                      <span className={cn('text-2xl font-bold', type.color)}>{remaining}</span>
                      <span className="text-sm text-slate-500">/ {balance.total} days remaining</span>
                    </div>
                    <Progress value={(balance.used / balance.total) * 100} className="mt-3" indicatorClassName={type.bar} />
                    <p className="text-xs text-slate-500 mt-1">{balance.used} days used</p>
                  </div>
                );
              })}
            </div>
          )}

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm">Leave History</CardTitle>
                <Button size="sm" variant="outline">
                  <Calendar className="h-3.5 w-3.5" /> Request Leave
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {leaves.length > 0 ? (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-800">
                      <th className="text-left py-2.5 px-3 text-xs text-slate-500 font-semibold uppercase">Type</th>
                      <th className="text-left py-2.5 px-3 text-xs text-slate-500 font-semibold uppercase">From</th>
                      <th className="text-left py-2.5 px-3 text-xs text-slate-500 font-semibold uppercase">To</th>
                      <th className="text-left py-2.5 px-3 text-xs text-slate-500 font-semibold uppercase">Days</th>
                      <th className="text-left py-2.5 px-3 text-xs text-slate-500 font-semibold uppercase">Status</th>
                      <th className="text-left py-2.5 px-3 text-xs text-slate-500 font-semibold uppercase">Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {leaves.map(leave => (
                      <tr key={leave.id} className="border-b border-slate-800/50 hover:bg-slate-800/20">
                        <td className="py-2.5 px-3 text-slate-300">{leave.type}</td>
                        <td className="py-2.5 px-3 text-slate-400">{formatDate(leave.fromDate)}</td>
                        <td className="py-2.5 px-3 text-slate-400">{formatDate(leave.toDate)}</td>
                        <td className="py-2.5 px-3 text-slate-300 font-medium">{leave.days}</td>
                        <td className="py-2.5 px-3">
                          <span className={cn(
                            'text-xs px-2 py-0.5 rounded-full font-medium',
                            leave.status === 'Approved' ? 'bg-emerald-500/15 text-emerald-400' :
                            leave.status === 'Pending' ? 'bg-amber-500/15 text-amber-400' :
                            'bg-rose-500/15 text-rose-400'
                          )}>{leave.status}</span>
                        </td>
                        <td className="py-2.5 px-3 text-slate-500 max-w-[200px] truncate">{leave.reason}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="py-8 text-center text-slate-500">No leave history</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Payroll Tab */}
        <TabsContent value="payroll">
          <Card>
            <CardHeader><CardTitle className="text-sm">Payroll History</CardTitle></CardHeader>
            <CardContent>
              {payroll.length > 0 ? (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-800">
                      <th className="text-left py-2.5 px-3 text-xs text-slate-500 font-semibold uppercase">Period</th>
                      <th className="text-right py-2.5 px-3 text-xs text-slate-500 font-semibold uppercase">Base</th>
                      <th className="text-right py-2.5 px-3 text-xs text-slate-500 font-semibold uppercase">Allowances</th>
                      <th className="text-right py-2.5 px-3 text-xs text-slate-500 font-semibold uppercase">Deductions</th>
                      <th className="text-right py-2.5 px-3 text-xs text-slate-500 font-semibold uppercase">Bonus</th>
                      <th className="text-right py-2.5 px-3 text-xs text-slate-500 font-semibold uppercase">Net Pay</th>
                      <th className="text-left py-2.5 px-3 text-xs text-slate-500 font-semibold uppercase">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {payroll.map(rec => (
                      <tr key={rec.id} className="border-b border-slate-800/50 hover:bg-slate-800/20">
                        <td className="py-2.5 px-3 text-slate-300">{rec.month} {rec.year}</td>
                        <td className="py-2.5 px-3 text-slate-400 text-right">{formatCurrency(rec.baseSalary)}</td>
                        <td className="py-2.5 px-3 text-emerald-400 text-right">+{formatCurrency(rec.allowances)}</td>
                        <td className="py-2.5 px-3 text-rose-400 text-right">-{formatCurrency(rec.deductions)}</td>
                        <td className="py-2.5 px-3 text-amber-400 text-right">{rec.bonus > 0 ? `+${formatCurrency(rec.bonus)}` : '—'}</td>
                        <td className="py-2.5 px-3 text-slate-100 font-semibold text-right">{formatCurrency(rec.netPay)}</td>
                        <td className="py-2.5 px-3">
                          <span className={cn(
                            'text-xs px-2 py-0.5 rounded-full font-medium',
                            rec.status === 'Paid' ? 'bg-emerald-500/15 text-emerald-400' :
                            rec.status === 'Processing' ? 'bg-amber-500/15 text-amber-400' :
                            'bg-slate-700 text-slate-400'
                          )}>{rec.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="py-8 text-center text-slate-500">No payroll records</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Documents Tab */}
        <TabsContent value="documents">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {employee.documents.map(doc => (
              <Card key={doc.id} className="card-hover">
                <CardContent className="p-4">
                  <div className="h-12 w-12 rounded-xl bg-indigo-500/15 flex items-center justify-center mb-3">
                    <FileText className="h-6 w-6 text-indigo-400" />
                  </div>
                  <p className="font-medium text-slate-200 text-sm">{doc.name}</p>
                  <p className="text-xs text-slate-500 mt-1 uppercase">{doc.type} · {formatDate(doc.uploadedAt)}</p>
                  <Button variant="ghost" size="sm" className="mt-3 w-full text-xs">Download</Button>
                </CardContent>
              </Card>
            ))}
            <div className="border-2 border-dashed border-slate-700 rounded-2xl p-6 flex flex-col items-center justify-center gap-2 hover:border-slate-600 transition-colors cursor-pointer">
              <FileText className="h-8 w-8 text-slate-600" />
              <p className="text-sm text-slate-500">Upload Document</p>
            </div>
          </div>
        </TabsContent>

        {/* Timeline Tab */}
        <TabsContent value="timeline">
          <Card>
            <CardContent className="p-6">
              <div className="space-y-6">
                {[
                  { date: employmentInfo.joinDate, title: 'Employee Joined', desc: `Started as ${employmentInfo.designation} in ${employmentInfo.department}`, icon: Briefcase, color: 'text-emerald-400', bg: 'bg-emerald-500/15' },
                  ...reviews.filter(r => r.status === 'Completed').map(r => ({
                    date: r.reviewDate,
                    title: `Performance Review — ${r.quarter} ${r.year}`,
                    desc: `Overall score: ${r.overallScore}/100`,
                    icon: TrendingUp,
                    color: 'text-indigo-400',
                    bg: 'bg-indigo-500/15',
                  })),
                  ...leaves.filter(l => l.status === 'Approved').map(l => ({
                    date: l.fromDate,
                    title: `${l.type} Leave Approved`,
                    desc: `${l.days} days from ${formatDate(l.fromDate)} to ${formatDate(l.toDate)}`,
                    icon: Calendar,
                    color: 'text-amber-400',
                    bg: 'bg-amber-500/15',
                  })),
                ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((event, i) => {
                  const Icon = event.icon;
                  return (
                    <div key={i} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className={cn('h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0', event.bg)}>
                          <Icon className={cn('h-4 w-4', event.color)} />
                        </div>
                        {i < 10 && <div className="w-px h-6 bg-slate-800 mt-2" />}
                      </div>
                      <div className="flex-1 pb-2">
                        <p className="text-sm font-medium text-slate-200">{event.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">{event.desc}</p>
                        <p className="text-xs text-slate-600 mt-1">{formatDate(event.date)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
