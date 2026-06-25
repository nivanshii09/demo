import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Edit, Trash2, BookOpen } from 'lucide-react';
import DataTable from '@/components/shared/DataTable';
import PageHeader from '@/components/shared/PageHeader';

const DEPARTMENTS = ['Computer Science', 'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Business Administration', 'Mathematics', 'Physics', 'Chemistry'];
const emptyForm = { name: '', code: '', faculty: '', department: '', credits: 3, semester: 1, description: '', max_students: 60 };

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const load = async () => { setLoading(true); setCourses(await base44.entities.Course.list('-created_date', 200)); setLoading(false); };
  useEffect(() => { load(); }, []);

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));
  const openCreate = () => { setEditing(null); setForm(emptyForm); setDialogOpen(true); };
  const openEdit = (c) => { setEditing(c); setForm({ name: c.name, code: c.code, faculty: c.faculty || '', department: c.department, credits: c.credits, semester: c.semester, description: c.description || '', max_students: c.max_students || 60 }); setDialogOpen(true); };

  const handleSave = async () => {
    if (!form.name || !form.code || !form.department) {
      toast({ title: 'Validation Error', description: 'Please fill required fields.', variant: 'destructive' });
      return;
    }
    setSaving(true);
    if (editing) {
      await base44.entities.Course.update(editing.id, form);
      toast({ title: 'Course updated' });
    } else {
      await base44.entities.Course.create(form);
      toast({ title: 'Course created' });
    }
    setSaving(false);
    setDialogOpen(false);
    load();
  };

  const handleDelete = async (id) => {
    await base44.entities.Course.delete(id);
    toast({ title: 'Course deleted' });
    load();
  };

  const columns = [
    { key: 'name', label: 'Course', render: (v, row) => (
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
          <BookOpen className="w-4 h-4 text-primary" />
        </div>
        <div><p className="font-medium text-sm">{v}</p><p className="text-xs text-muted-foreground">{row.code}</p></div>
      </div>
    )},
    { key: 'department', label: 'Department', render: v => <span className="text-sm">{v?.split(' ')[0]}</span> },
    { key: 'faculty', label: 'Faculty' },
    { key: 'credits', label: 'Credits' },
    { key: 'semester', label: 'Sem' },
  ];

  return (
    <div>
      <PageHeader title="Courses" description={`${courses.length} courses available`}>
        <Button size="sm" onClick={openCreate}><Plus className="w-4 h-4 mr-1" /> Add Course</Button>
      </PageHeader>

      <DataTable data={courses} columns={columns} loading={loading} searchPlaceholder="Search courses..."
        actions={row => (
          <div className="flex items-center justify-end gap-1">
            <Button variant="ghost" size="icon" onClick={() => openEdit(row)}><Edit className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(row.id)}><Trash2 className="w-4 h-4" /></Button>
          </div>
        )}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Edit Course' : 'Add Course'}</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Course Name *</Label><Input value={form.name} onChange={e => set('name', e.target.value)} /></div>
              <div><Label>Code *</Label><Input value={form.code} onChange={e => set('code', e.target.value)} placeholder="CS101" /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Department *</Label>
                <Select value={form.department} onValueChange={v => set('department', v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Faculty</Label><Input value={form.faculty} onChange={e => set('faculty', e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div><Label>Credits</Label><Input type="number" min={1} max={6} value={form.credits} onChange={e => set('credits', parseInt(e.target.value))} /></div>
              <div><Label>Semester</Label><Input type="number" min={1} max={8} value={form.semester} onChange={e => set('semester', parseInt(e.target.value))} /></div>
              <div><Label>Max Students</Label><Input type="number" min={1} value={form.max_students} onChange={e => set('max_students', parseInt(e.target.value))} /></div>
            </div>
            <div><Label>Description</Label><Textarea value={form.description} onChange={e => set('description', e.target.value)} rows={3} /></div>
            <Button onClick={handleSave} disabled={saving} className="mt-2">{saving ? 'Saving...' : editing ? 'Update Course' : 'Add Course'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}