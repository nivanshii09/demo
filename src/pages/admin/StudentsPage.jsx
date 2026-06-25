import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Edit, Trash2, Eye, Upload } from 'lucide-react';
import DataTable from '@/components/shared/DataTable';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';

const DEPARTMENTS = ['Computer Science', 'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Business Administration', 'Mathematics', 'Physics', 'Chemistry'];

const emptyForm = { name: '', roll_number: '', email: '', department: '', semester: 1, phone: '', address: '', gender: '', guardian_name: '', guardian_phone: '', status: 'active' };

export default function StudentsPage() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    const data = await base44.entities.Student.list('-created_date', 200);
    setStudents(data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const openCreate = () => { setEditing(null); setForm(emptyForm); setDialogOpen(true); };
  const openEdit = (s) => { setEditing(s); setForm({ name: s.name, roll_number: s.roll_number, email: s.email, department: s.department, semester: s.semester, phone: s.phone || '', address: s.address || '', gender: s.gender || '', guardian_name: s.guardian_name || '', guardian_phone: s.guardian_phone || '', status: s.status || 'active' }); setDialogOpen(true); };
  const openView = (s) => { setViewing(s); setViewDialogOpen(true); };

  const handleSave = async () => {
    if (!form.name || !form.roll_number || !form.email || !form.department) {
      toast({ title: 'Validation Error', description: 'Please fill all required fields.', variant: 'destructive' });
      return;
    }
    setSaving(true);
    if (editing) {
      await base44.entities.Student.update(editing.id, form);
      toast({ title: 'Student updated successfully' });
    } else {
      await base44.entities.Student.create(form);
      toast({ title: 'Student added successfully' });
    }
    setSaving(false);
    setDialogOpen(false);
    load();
  };

  const handleDelete = async (id) => {
    await base44.entities.Student.delete(id);
    toast({ title: 'Student deleted' });
    load();
  };

  const handleBulkDelete = async (ids) => {
    await Promise.all(ids.map(id => base44.entities.Student.delete(id)));
    toast({ title: `${ids.length} students deleted` });
    load();
  };

  const handleExport = (data) => {
    const headers = ['Name', 'Roll Number', 'Email', 'Department', 'Semester', 'Phone', 'Status'];
    const rows = data.map(s => [s.name, s.roll_number, s.email, s.department, s.semester, s.phone || '', s.status || 'active']);
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'students.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    const result = await base44.integrations.Core.ExtractDataFromUploadedFile({
      file_url,
      json_schema: {
        type: 'object',
        properties: {
          students: {
            type: 'array',
            items: {
              type: 'object',
              properties: { name: { type: 'string' }, roll_number: { type: 'string' }, email: { type: 'string' }, department: { type: 'string' }, semester: { type: 'number' } }
            }
          }
        }
      }
    });
    if (result.status === 'success' && result.output?.students) {
      await base44.entities.Student.bulkCreate(result.output.students);
      toast({ title: `${result.output.students.length} students imported` });
      load();
    } else {
      toast({ title: 'Import failed', description: 'Could not parse CSV.', variant: 'destructive' });
    }
  };

  const columns = [
    { key: 'name', label: 'Name', render: (v, row) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
          {v?.split(' ').map(n => n[0]).join('').slice(0, 2)}
        </div>
        <div><p className="font-medium text-sm">{v}</p><p className="text-xs text-muted-foreground">{row.email}</p></div>
      </div>
    )},
    { key: 'roll_number', label: 'Roll No.' },
    { key: 'department', label: 'Department', render: v => <span className="text-sm">{v?.split(' ')[0]}</span> },
    { key: 'semester', label: 'Sem' },
    { key: 'status', label: 'Status', render: v => <StatusBadge status={v || 'active'} /> },
  ];

  return (
    <div>
      <PageHeader title="Students" description={`${students.length} students registered`}>
        <label className="cursor-pointer">
          <input type="file" accept=".csv" className="hidden" onChange={handleImport} />
          <Button variant="outline" size="sm" asChild><span><Upload className="w-4 h-4 mr-1" /> Import CSV</span></Button>
        </label>
        <Button size="sm" onClick={openCreate}><Plus className="w-4 h-4 mr-1" /> Add Student</Button>
      </PageHeader>

      <DataTable
        data={students}
        columns={columns}
        loading={loading}
        searchPlaceholder="Search students..."
        onBulkDelete={handleBulkDelete}
        onExport={handleExport}
        actions={row => (
          <div className="flex items-center justify-end gap-1">
            <Button variant="ghost" size="icon" onClick={() => openView(row)}><Eye className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" onClick={() => openEdit(row)}><Edit className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(row.id)}><Trash2 className="w-4 h-4" /></Button>
          </div>
        )}
      />

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Edit Student' : 'Add Student'}</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Name *</Label><Input value={form.name} onChange={e => set('name', e.target.value)} /></div>
              <div><Label>Roll Number *</Label><Input value={form.roll_number} onChange={e => set('roll_number', e.target.value)} /></div>
            </div>
            <div><Label>Email *</Label><Input type="email" value={form.email} onChange={e => set('email', e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Department *</Label>
                <Select value={form.department} onValueChange={v => set('department', v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{DEPARTMENTS.map(d => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Semester *</Label><Input type="number" min={1} max={8} value={form.semester} onChange={e => set('semester', parseInt(e.target.value))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Phone</Label><Input value={form.phone} onChange={e => set('phone', e.target.value)} /></div>
              <div>
                <Label>Gender</Label>
                <Select value={form.gender} onValueChange={v => set('gender', v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{['Male', 'Female', 'Other'].map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div><Label>Address</Label><Input value={form.address} onChange={e => set('address', e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Guardian Name</Label><Input value={form.guardian_name} onChange={e => set('guardian_name', e.target.value)} /></div>
              <div><Label>Guardian Phone</Label><Input value={form.guardian_phone} onChange={e => set('guardian_phone', e.target.value)} /></div>
            </div>
            <div>
              <Label>Status</Label>
              <Select value={form.status} onValueChange={v => set('status', v)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>{['active', 'inactive', 'graduated', 'suspended'].map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <Button onClick={handleSave} disabled={saving} className="mt-2">{saving ? 'Saving...' : editing ? 'Update Student' : 'Add Student'}</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Student Details</DialogTitle></DialogHeader>
          {viewing && (
            <div className="space-y-4 py-2">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center font-heading font-bold text-primary text-xl">
                  {viewing.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div>
                  <h3 className="font-heading font-semibold text-lg">{viewing.name}</h3>
                  <p className="text-sm text-muted-foreground">{viewing.roll_number}</p>
                  <StatusBadge status={viewing.status || 'active'} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  ['Email', viewing.email],
                  ['Department', viewing.department],
                  ['Semester', viewing.semester],
                  ['Phone', viewing.phone || '—'],
                  ['Gender', viewing.gender || '—'],
                  ['Address', viewing.address || '—'],
                  ['Guardian', viewing.guardian_name || '—'],
                  ['Guardian Phone', viewing.guardian_phone || '—'],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-muted-foreground text-xs">{label}</p>
                    <p className="font-medium">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}