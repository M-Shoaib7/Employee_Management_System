'use client';
import React, { useState, useMemo } from 'react';
import { Plus, Star, Trophy, TrendingUp, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, ZAxis, Cell
} from 'recharts';
import { useEmployeeStore, usePerformanceStore } from '@/hooks/use-store';
import { useToast } from '@/contexts/toast-context';
import { formatDate, getInitials, getAvatarColor, getPerformanceColor, getPerformanceLabel } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { PerformanceReview } from '@/lib/types';

const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];
const YEARS = [2026, 2025, 2024];

export default function PerformancePage() {
  const { employees } = useEmployeeStore();
  const { reviews, addReview } = usePerformanceStore();
  const { success } = useToast();

  const [selectedQuarter, setSelectedQuarter] = useState('Q1');
  const [selectedYear, setSelectedYear] = useState('2026');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    employeeId: '', reviewerId: '',
    comm: 7, tech: 7, lead: 7, team: 7, punct: 7,
    feedback: '', goals: '',
    reviewDate: new Date().toISOString().split('T')[0],
  });

  const filteredReviews = useMemo(() => {
    return reviews.filter(r => r.quarter === selectedQuarter && r.year === parseInt(selectedYear));
  }, [reviews, selectedQuarter, selectedYear]);

  // Leaderboard
  const leaderboard = useMemo(() => {
    const empScores = employees.map(emp => ({
      emp,
      score: emp.performanceScore || 0,
    })).sort((a, b) => b.score - a.score).slice(0, 10);
    return empScores;
  }, [employees]);

  // Dept performance
  const deptPerf = useMemo(() => {
    const depts: Record<string, number[]> = {};
    employees.forEach(e => {
      if (!depts[e.employmentInfo.department]) depts[e.employmentInfo.department] = [];
      depts[e.employmentInfo.department].push(e.performanceScore || 0);
    });
    return Object.entries(depts).map(([name, scores]) => ({
      name: name.length > 10 ? name.slice(0, 10) + '...' : name,
      fullName: name,
      avg: Math.round(scores.reduce((a, b) => a + b, 0) / scores.length),
    })).sort((a, b) => b.avg - a.avg);
  }, [employees]);

  // Score distribution
  const distribution = useMemo(() => {
    const ranges = [
      { label: '90-100', min: 90, max: 100, color: '#10b981' },
      { label: '75-89', min: 75, max: 89, color: '#6366f1' },
      { label: '60-74', min: 60, max: 74, color: '#f59e0b' },
      { label: '45-59', min: 45, max: 59, color: '#f97316' },
      { label: '0-44', min: 0, max: 44, color: '#f43f5e' },
    ];
    return ranges.map(r => ({
      ...r,
      count: employees.filter(e => (e.performanceScore || 0) >= r.min && (e.performanceScore || 0) <= r.max).length,
    }));
  }, [employees]);

  const handleSubmit = () => {
    const scores = {
      communication: form.comm,
      technical: form.tech,
      leadership: form.lead,
      teamwork: form.team,
      punctuality: form.punct,
    };
    const overallScore = Math.round(Object.values(scores).reduce((a, b) => a + b, 0) / 5 * 10);
    const review: PerformanceReview = {
      id: `PRV-${Date.now()}`,
      employeeId: form.employeeId,
      reviewerId: form.reviewerId || 'admin',
      quarter: selectedQuarter,
      year: parseInt(selectedYear),
      scores,
      overallScore,
      feedback: form.feedback,
      goals: form.goals,
      status: 'Completed',
      reviewDate: form.reviewDate,
    };
    addReview(review);
    success('Review submitted', 'Performance review has been saved.');
    setModalOpen(false);
  };

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-[1600px] mx-auto">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <Select value={selectedQuarter} onValueChange={setSelectedQuarter}>
          <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
          <SelectContent>{QUARTERS.map(q => <SelectItem key={q} value={q}>{q}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={selectedYear} onValueChange={setSelectedYear}>
          <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
          <SelectContent>{YEARS.map(y => <SelectItem key={y} value={String(y)}>{y}</SelectItem>)}</SelectContent>
        </Select>
        <Button className="ml-auto" onClick={() => setModalOpen(true)}><Plus className="h-4 w-4" /> Schedule Review</Button>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Dept comparison */}
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="text-sm">Department Performance</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={deptPerf} margin={{ top: 5, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <Tooltip content={({ active, payload }) => active && payload?.length ? (
                  <div className="bg-slate-900 border border-slate-700 rounded-xl p-3 text-xs">
                    <p className="text-slate-200 font-medium">{payload[0]?.payload?.fullName}</p>
                    <p className="text-indigo-400">Avg Score: {payload[0]?.value}/100</p>
                  </div>
                ) : null} />
                <Bar dataKey="avg" radius={[6, 6, 0, 0]} fill="#6366f1" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Distribution */}
        <Card>
          <CardHeader><CardTitle className="text-sm">Score Distribution</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3">
              {distribution.map(d => (
                <div key={d.label}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">{d.label}</span>
                    <span className="font-medium" style={{ color: d.color }}>{d.count} employees</span>
                  </div>
                  <Progress value={employees.length > 0 ? (d.count / employees.length) * 100 : 0} className="h-2" indicatorClassName="" style={{ '--progress-color': d.color } as React.CSSProperties} />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Leaderboard */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Trophy className="h-4.5 w-4.5 text-yellow-400" />
            <CardTitle className="text-sm">Performance Leaderboard</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {leaderboard.map(({ emp, score }, i) => (
              <div key={emp.id} className={cn(
                'flex items-center gap-4 p-3 rounded-xl',
                i === 0 ? 'bg-yellow-500/10 border border-yellow-500/20' :
                i === 1 ? 'bg-slate-500/10 border border-slate-500/20' :
                i === 2 ? 'bg-orange-500/10 border border-orange-500/20' :
                'bg-slate-800/30'
              )}>
                <div className={cn(
                  'h-8 w-8 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0',
                  i === 0 ? 'bg-yellow-500 text-black' :
                  i === 1 ? 'bg-slate-400 text-black' :
                  i === 2 ? 'bg-orange-500 text-white' :
                  'bg-slate-700 text-slate-400'
                )}>
                  {i < 3 ? ['🥇', '🥈', '🥉'][i] : i + 1}
                </div>
                <Avatar className="h-9 w-9">
                  <AvatarFallback className={cn('text-xs text-white', getAvatarColor(emp.personalInfo.fullName))}>
                    {getInitials(emp.personalInfo.fullName)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200">{emp.personalInfo.fullName}</p>
                  <p className="text-xs text-slate-500">{emp.employmentInfo.designation} · {emp.employmentInfo.department}</p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-24">
                    <Progress value={score} className="h-1.5" indicatorClassName={score >= 80 ? 'bg-emerald-500' : score >= 60 ? 'bg-amber-500' : 'bg-rose-500'} />
                  </div>
                  <span className={cn('font-bold text-sm w-12 text-right', getPerformanceColor(score))}>{score}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Reviews table */}
      <Card>
        <CardHeader><CardTitle className="text-sm">Reviews — {selectedQuarter} {selectedYear}</CardTitle></CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/60">
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Employee</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Reviewer</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Score</th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {filteredReviews.slice(0, 15).map(r => {
                  const emp = employees.find(e => e.id === r.employeeId);
                  const reviewer = employees.find(e => e.id === r.reviewerId);
                  return (
                    <tr key={r.id} className="hover:bg-slate-800/20">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Avatar className="h-7 w-7">
                            <AvatarFallback className={cn('text-xs text-white', emp ? getAvatarColor(emp.personalInfo.fullName) : 'bg-slate-700')}>
                              {emp ? getInitials(emp.personalInfo.fullName) : '?'}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-slate-300">{emp?.personalInfo.fullName || r.employeeId}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-400">{reviewer?.personalInfo.fullName || 'Admin'}</td>
                      <td className="px-4 py-3 text-slate-400">{formatDate(r.reviewDate)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className={cn('font-bold', getPerformanceColor(r.overallScore))}>{r.overallScore}</span>
                          <span className="text-xs text-slate-500">{getPerformanceLabel(r.overallScore)}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn(
                          'text-xs px-2.5 py-1 rounded-full font-medium',
                          r.status === 'Completed' ? 'bg-emerald-500/15 text-emerald-400' :
                          r.status === 'Scheduled' ? 'bg-indigo-500/15 text-indigo-400' :
                          'bg-rose-500/15 text-rose-400'
                        )}>{r.status}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {filteredReviews.length === 0 && (
              <div className="py-12 text-center text-slate-500">No reviews for {selectedQuarter} {selectedYear}</div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Schedule Review Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>Performance Review</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2 max-h-[70vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Employee</Label>
                <Select value={form.employeeId} onValueChange={v => setForm(p => ({ ...p, employeeId: v }))}>
                  <SelectTrigger><SelectValue placeholder="Select employee" /></SelectTrigger>
                  <SelectContent>{employees.map(e => <SelectItem key={e.id} value={e.id}>{e.personalInfo.fullName}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Review Date</Label>
                <Input type="date" value={form.reviewDate} onChange={e => setForm(p => ({ ...p, reviewDate: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-3 p-4 rounded-xl bg-slate-800/40 border border-slate-800">
              <p className="text-sm font-medium text-slate-300">Competency Scores (1-10)</p>
              {[
                { key: 'comm', label: 'Communication' },
                { key: 'tech', label: 'Technical Skills' },
                { key: 'lead', label: 'Leadership' },
                { key: 'team', label: 'Teamwork' },
                { key: 'punct', label: 'Punctuality' },
              ].map(comp => (
                <div key={comp.key} className="flex items-center gap-3">
                  <span className="text-sm text-slate-400 w-32">{comp.label}</span>
                  <input
                    type="range" min="1" max="10"
                    value={form[comp.key as keyof typeof form] as number}
                    onChange={e => setForm(p => ({ ...p, [comp.key]: parseInt(e.target.value) }))}
                    className="flex-1"
                  />
                  <span className="text-sm font-bold text-indigo-400 w-6 text-right">{form[comp.key as keyof typeof form]}</span>
                </div>
              ))}
              <div className="pt-2 border-t border-slate-700">
                <p className="text-xs text-slate-500">Overall Score: <span className="text-indigo-400 font-bold">
                  {Math.round((form.comm + form.tech + form.lead + form.team + form.punct) / 5 * 10)}/100
                </span></p>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Feedback</Label>
              <Textarea value={form.feedback} onChange={e => setForm(p => ({ ...p, feedback: e.target.value }))} placeholder="Performance feedback..." rows={3} />
            </div>
            <div className="space-y-2">
              <Label>Goals for Next Quarter</Label>
              <Textarea value={form.goals} onChange={e => setForm(p => ({ ...p, goals: e.target.value }))} placeholder="Goals and OKRs..." rows={2} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSubmit} disabled={!form.employeeId}>Submit Review</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
