import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Edit, Trash2 } from 'lucide-react';
import DataTable from '@/components/shared/DataTable';
import PageHeader from '@/components/shared/PageHeader';

function calcGrade(pct) {
  if (pct >= 90) return 'A+';
  if (pct >= 80) return 'A';
  if (pct >= 70) return 'B+';
  if (pct >= 60) return 'B';
  if (pct >= 50) return 'C';
  if (pct >= 40) return 'D';
  return 'F';
}

function gradeToPoints(grade) {
  const map = { 'A+': 4.0, 'A': 3.7, 'B+': 3.3, 'B': 3.0, 'C': 2.0, 'D': 1.0, 'F': 0 };
  return map[grade] || 0;
}

const emptyForm = { student_id: '', course_id: '', exam_type: 'midterm', marks_obtained: 0, total_marks: 100, remarks: '' };

export default function MarksPage() {
  const [marks, setMarks] = useState([]);
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    const [m, s, c] = await Promise.all([
      base44.entities.Mark.list('-created_date', 500),
      base44.entities.Student.list('-name', 200),
      base44.entities.Course.list(),
    ]);
    setMarks(m);
    setStudents(s);
    setCourses(c);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));
  const openCreate = () => { setEditing(null); setForm(emptyForm); setDialogOpen(true); };
  const openEdit = (m) => {
    setEditing(m);
    setForm({ student_id: m.student_id, course_id: m.course_id, exam_type: m.exam_type, marks_obtained: m.marks_obtained, total_marks: m.total_marks, remarks: m.remarks || '' });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.student_id || !form.course_id) {
      toast({ title: 'Select student and course', variant: 'destructive' });
      return;
    }
    const pct = (form.marks_obtained / form.total_marks) * 100;
    const grade = calcGrade(pct);
    setSaving(true);
    const data = { ...form, grade };
    if (editing) {
      await base44.entities.Mark.update(editing.id, data);
      toast({ title: 'Marks updated' });
    } else {
      await base44.entities.Mark.create(data);
      toast({ title: 'Marks added' });
    }
    setSaving(false);
    setDialogOpen(false);
    load();
  };

  const handleDelete = async (id) => {
    await base44.entities.Mark.delete(id);
    toast({ title: 'Mark deleted' });
    load();
  };

  const columns = [
    { key: 'student_id', label: 'Student', render: v => { const s = students.find(st => st.id === v); return s?.name || '—'; } },
    { key: 'course_id', label: 'Course', render: v => { const c = courses.find(co => co.id === v); return c?.name || '—'; } },
    { key: 'exam_type', label: 'Exam', render: v => <span className="capitalize text-sm">{v}</span> },
    { key: 'marks_obtained', label: 'Marks', render: (v, row) => <span className="font-semibold">{v}/{row.total_marks}</span> },
    { key: 'grade', label: 'Grade', render: v => (
      <span className={`px-2 py-0.5 rounded-md text-xs font-bold ${
        v === 'A+' || v === 'A' ? 'bg-emerald-100 text-emerald-700' :
        v === 'B+' || v === 'B' ? 'bg-blue-100 text-blue-700' :
        v === 'C' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'
      }`}>{v}</span>
    )},
  ];

  return (
    <div>
      <PageHeader title="Marks" description="Manage student marks and grades.">
        <Button size="sm" onClick={openCreate}><Plus className="w-4 h-4 mr-1" /> Add Marks</Button>
      </PageHeader>

      <DataTable data={marks} columns={columns} loading={loading} searchPlaceholder="Search marks..."
        actions={row => (
          <div className="flex items-center justify-end gap-1">
            <Button variant="ghost" size="icon" onClick={() => openEdit(row)}><Edit className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(row.id)}><Trash2 className="w-4 h-4" /></Button>
          </div>
        )}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>{editing ? 'Edit Marks' : 'Add Marks'}</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2">
            <div>
              <Label>Student *</Label>
              <Select value={form.student_id} onValueChange={v => set('student_id', v)}>
                <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                <SelectContent>{students.map(s => <SelectItem key={s.id} value={s.id}>{s.name} ({s.roll_number})</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Course *</Label>
              <Select value={form.course_id} onValueChange={v => set('course_id', v)}>
                <SelectTrigger><SelectValue placeholder="Select course" /></SelectTrigger>
                <SelectContent>{courses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label>Exam Type</Label>
              <Select value={form.exam_type} onValueChange={v => set('exam_type', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{['midterm', 'final', 'quiz', 'assignment', 'project'].map(t => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Marks Obtained</Label><Input type="number" min={0} value={form.marks_obtained} onChange={e => set('marks_obtained', parseFloat(e.target.value))} /></div>
              <div><Label>Total Marks</Label><Input type="number" min={1} value={form.total_marks} onChange={e => set('total_marks', parseFloat(e.target.value))} /></div>
            </div>
            {form.total_marks > 0 && (
              <p className="text-sm text-muted-foreground">
                Percentage: {((form.marks_obtained / form.total_marks) * 100).toFixed(1)}% — Grade: <span className="font-bold">{calcGrade((form.marks_obtained / form.total_marks) * 100)}</span>
              </p>
            )}
            <div><Label>Remarks</Label><Input value={form.remarks} onChange={e => set('remarks', e.target.value)} /></div>
            <Button onClick={handleSave} disabled={saving} className="mt-2">{saving ? 'Saving...' : editing ? 'Update Marks' : 'Add Marks'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}