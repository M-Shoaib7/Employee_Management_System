'use client';
import React, { useState, useMemo } from 'react';
import { format } from 'date-fns';
import { Plus, Edit, Trash2, Pin, PinOff, Search, Megaphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useAnnouncementStore, useEmployeeStore } from '@/hooks/use-store';
import { useToast } from '@/contexts/toast-context';
import { formatRelativeTime, getInitials, getAvatarColor } from '@/lib/utils';
import { cn } from '@/lib/utils';
import { Announcement } from '@/lib/types';

const PRIORITY_CONFIG = {
  High: { color: 'text-rose-400', bg: 'bg-rose-500/15', border: 'border-rose-500/30', dot: 'bg-rose-500' },
  Medium: { color: 'text-amber-400', bg: 'bg-amber-500/15', border: 'border-amber-500/30', dot: 'bg-amber-500' },
  Low: { color: 'text-slate-400', bg: 'bg-slate-500/15', border: 'border-slate-500/30', dot: 'bg-slate-500' },
};

export default function AnnouncementsPage() {
  const { announcements, addAnnouncement, updateAnnouncement, deleteAnnouncement } = useAnnouncementStore();
  const { employees } = useEmployeeStore();
  const { success } = useToast();

  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAnn, setEditingAnn] = useState<Announcement | null>(null);
  const [form, setForm] = useState({
    title: '',
    body: '',
    priority: 'Medium' as Announcement['priority'],
    targetAudience: 'All',
    isPinned: false,
  });

  const filtered = useMemo(() => {
    let result = announcements;
    if (search) result = result.filter(a => a.title.toLowerCase().includes(search.toLowerCase()) || a.body.toLowerCase().includes(search.toLowerCase()));
    if (priorityFilter !== 'all') result = result.filter(a => a.priority === priorityFilter);
    return [...result.filter(a => a.isPinned), ...result.filter(a => !a.isPinned)];
  }, [announcements, search, priorityFilter]);

  const openAdd = () => { setEditingAnn(null); setForm({ title: '', body: '', priority: 'Medium', targetAudience: 'All', isPinned: false }); setModalOpen(true); };
  const openEdit = (ann: Announcement) => { setEditingAnn(ann); setForm({ title: ann.title, body: ann.body, priority: ann.priority, targetAudience: ann.targetAudience, isPinned: ann.isPinned }); setModalOpen(true); };

  const handleSave = () => {
    if (!form.title || !form.body) return;
    if (editingAnn) {
      updateAnnouncement(editingAnn.id, form);
      success('Announcement updated');
    } else {
      const ann: Announcement = {
        id: `ANN-${Date.now()}`,
        ...form,
        authorId: 'admin',
        createdAt: new Date().toISOString(),
      };
      addAnnouncement(ann);
      success('Announcement published');
    }
    setModalOpen(false);
  };

  const handleTogglePin = (ann: Announcement) => {
    updateAnnouncement(ann.id, { isPinned: !ann.isPinned });
    success(ann.isPinned ? 'Unpinned' : 'Pinned', ann.title);
  };

  const getAuthor = (authorId: string) => employees.find(e => e.id === authorId);

  return (
    <div className="p-4 md:p-6 space-y-6 max-w-[1000px] mx-auto">
      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search announcements..." className="pl-9" />
        </div>
        <Select value={priorityFilter} onValueChange={setPriorityFilter}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="High">High</SelectItem>
            <SelectItem value="Medium">Medium</SelectItem>
            <SelectItem value="Low">Low</SelectItem>
          </SelectContent>
        </Select>
        <Button onClick={openAdd} className="ml-auto"><Plus className="h-4 w-4" /> New Announcement</Button>
      </div>

      {/* Feed */}
      <div className="space-y-4">
        {filtered.map(ann => {
          const config = PRIORITY_CONFIG[ann.priority];
          const author = getAuthor(ann.authorId);
          return (
            <Card key={ann.id} className={cn('overflow-hidden transition-all duration-200', ann.isPinned && 'ring-1 ring-indigo-500/30')}>
              <div className={cn('h-0.5 w-full', ann.isPinned ? 'bg-indigo-500' : config.dot.replace('bg-', 'bg-'))} />
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <Avatar className="h-9 w-9 flex-shrink-0 mt-0.5">
                      <AvatarFallback className={cn('text-xs text-white', author ? getAvatarColor(author.personalInfo.fullName) : 'bg-indigo-600')}>
                        {author ? getInitials(author.personalInfo.fullName) : 'HR'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        {ann.isPinned && (
                          <span className="flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-400 border border-indigo-500/20 font-medium">
                            <Pin className="h-2.5 w-2.5" /> Pinned
                          </span>
                        )}
                        <span className={cn('text-[10px] px-2 py-0.5 rounded-full font-semibold border', config.bg, config.color, config.border)}>
                          {ann.priority}
                        </span>
                        {ann.targetAudience !== 'All' && (
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                            {ann.targetAudience}
                          </span>
                        )}
                      </div>
                      <h3 className="font-semibold text-slate-100 text-base leading-snug">{ann.title}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {author?.personalInfo.fullName || 'HR Team'} · {formatRelativeTime(ann.createdAt)}
                      </p>
                      <p className="text-sm text-slate-400 mt-3 leading-relaxed">{ann.body}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 flex-shrink-0">
                    <Button variant="ghost" size="icon-sm" onClick={() => handleTogglePin(ann)} className={cn(ann.isPinned ? 'text-indigo-400' : 'text-slate-500')}>
                      {ann.isPinned ? <PinOff className="h-4 w-4" /> : <Pin className="h-4 w-4" />}
                    </Button>
                    <Button variant="ghost" size="icon-sm" onClick={() => openEdit(ann)} className="text-slate-400 hover:text-slate-200">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon-sm" className="text-slate-400 hover:text-rose-400">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Announcement</AlertDialogTitle>
                          <AlertDialogDescription>Are you sure you want to delete this announcement?</AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => { deleteAnnouncement(ann.id); success('Deleted', ann.title); }}>Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {filtered.length === 0 && (
          <div className="py-16 text-center">
            <Megaphone className="h-12 w-12 text-slate-700 mx-auto mb-3" />
            <p className="text-slate-400">No announcements found</p>
          </div>
        )}
      </div>

      {/* Modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editingAnn ? 'Edit Announcement' : 'New Announcement'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Title <span className="text-rose-400">*</span></Label>
              <Input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Announcement title..." />
            </div>
            <div className="space-y-2">
              <Label>Content <span className="text-rose-400">*</span></Label>
              <Textarea value={form.body} onChange={e => setForm(p => ({ ...p, body: e.target.value }))} placeholder="Write your announcement..." rows={4} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={form.priority} onValueChange={v => setForm(p => ({ ...p, priority: v as Announcement['priority'] }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Target Audience</Label>
                <Select value={form.targetAudience} onValueChange={v => setForm(p => ({ ...p, targetAudience: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All Employees</SelectItem>
                    <SelectItem value="Engineering">Engineering</SelectItem>
                    <SelectItem value="Finance">Finance</SelectItem>
                    <SelectItem value="HR">HR</SelectItem>
                    <SelectItem value="Sales">Sales</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-800/40">
              <div>
                <p className="text-sm font-medium text-slate-200">Pin announcement</p>
                <p className="text-xs text-slate-500">Pinned posts appear at the top</p>
              </div>
              <Switch checked={form.isPinned} onCheckedChange={v => setForm(p => ({ ...p, isPinned: v }))} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} disabled={!form.title || !form.body}>{editingAnn ? 'Save Changes' : 'Publish'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
