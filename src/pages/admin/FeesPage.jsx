import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Edit, Trash2, FileDown } from 'lucide-react';
import DataTable from '@/components/shared/DataTable';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';

const emptyForm = { student_id: '', amount: 0, fee_type: 'tuition', semester: 1, status: 'pending', due_date: '', payment_date: '', payment_method: '', receipt_number: '' };

export default function FeesPage() {
  const [fees, setFees] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const load = async () => {
    setLoading(true);
    const [f, s] = await Promise.all([
      base44.entities.Fee.list('-created_date', 500),
      base44.entities.Student.list('-name', 200),
    ]);
    setFees(f);
    setStudents(s);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }));
  const openCreate = () => { setEditing(null); setForm(emptyForm); setDialogOpen(true); };
  const openEdit = (f) => {
    setEditing(f);
    setForm({ student_id: f.student_id, amount: f.amount, fee_type: f.fee_type, semester: f.semester || 1, status: f.status, due_date: f.due_date || '', payment_date: f.payment_date || '', payment_method: f.payment_method || '', receipt_number: f.receipt_number || '' });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.student_id || !form.amount) {
      toast({ title: 'Fill required fields', variant: 'destructive' });
      return;
    }
    setSaving(true);
    if (editing) {
      await base44.entities.Fee.update(editing.id, form);
      toast({ title: 'Fee updated' });
    } else {
      await base44.entities.Fee.create(form);
      toast({ title: 'Fee added' });
    }
    setSaving(false);
    setDialogOpen(false);
    load();
  };

  const handleDelete = async (id) => {
    await base44.entities.Fee.delete(id);
    toast({ title: 'Fee deleted' });
    load();
  };

  const downloadInvoice = (row) => {
    const student = students.find(s => s.id === row.student_id);
    const content = `INVOICE\n\nStudent: ${student?.name || 'N/A'}\nRoll: ${student?.roll_number || 'N/A'}\n\nFee Type: ${row.fee_type}\nAmount: $${row.amount}\nStatus: ${row.status}\nDue Date: ${row.due_date || 'N/A'}\nPayment Date: ${row.payment_date || 'N/A'}\nReceipt: ${row.receipt_number || 'N/A'}\n\nGenerated: ${new Date().toLocaleDateString()}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `invoice_${student?.roll_number || row.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const columns = [
    { key: 'student_id', label: 'Student', render: v => { const s = students.find(st => st.id === v); return s ? <span className="font-medium text-sm">{s.name}</span> : '—'; }},
    { key: 'fee_type', label: 'Type', render: v => <span className="capitalize text-sm">{v}</span> },
    { key: 'amount', label: 'Amount', render: v => <span className="font-semibold">${v?.toLocaleString()}</span> },
    { key: 'status', label: 'Status', render: v => <StatusBadge status={v} /> },
    { key: 'due_date', label: 'Due Date', render: v => v || '—' },
  ];

  return (
    <div>
      <PageHeader title="Fees" description="Manage student fee records.">
        <Button size="sm" onClick={openCreate}><Plus className="w-4 h-4 mr-1" /> Add Fee</Button>
      </PageHeader>

      <DataTable data={fees} columns={columns} loading={loading} searchPlaceholder="Search fees..."
        actions={row => (
          <div className="flex items-center justify-end gap-1">
            <Button variant="ghost" size="icon" onClick={() => downloadInvoice(row)} title="Download Invoice"><FileDown className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" onClick={() => openEdit(row)}><Edit className="w-4 h-4" /></Button>
            <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDelete(row.id)}><Trash2 className="w-4 h-4" /></Button>
          </div>
        )}
      />

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{editing ? 'Edit Fee' : 'Add Fee'}</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2">
            <div>
              <Label>Student *</Label>
              <Select value={form.student_id} onValueChange={v => set('student_id', v)}>
                <SelectTrigger><SelectValue placeholder="Select student" /></SelectTrigger>
                <SelectContent>{students.map(s => <SelectItem key={s.id} value={s.id}>{s.name} ({s.roll_number})</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Amount *</Label><Input type="number" min={0} value={form.amount} onChange={e => set('amount', parseFloat(e.target.value))} /></div>
              <div>
                <Label>Fee Type</Label>
                <Select value={form.fee_type} onValueChange={v => set('fee_type', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['tuition', 'library', 'lab', 'hostel', 'transport', 'exam', 'other'].map(t => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Status</Label>
                <Select value={form.status} onValueChange={v => set('status', v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['paid', 'pending', 'overdue', 'partial'].map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Semester</Label><Input type="number" min={1} max={8} value={form.semester} onChange={e => set('semester', parseInt(e.target.value))} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Due Date</Label><Input type="date" value={form.due_date} onChange={e => set('due_date', e.target.value)} /></div>
              <div><Label>Payment Date</Label><Input type="date" value={form.payment_date} onChange={e => set('payment_date', e.target.value)} /></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Payment Method</Label>
                <Select value={form.payment_method} onValueChange={v => set('payment_method', v)}>
                  <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>{['cash', 'card', 'bank_transfer', 'online'].map(m => <SelectItem key={m} value={m} className="capitalize">{m.replace('_', ' ')}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Receipt #</Label><Input value={form.receipt_number} onChange={e => set('receipt_number', e.target.value)} /></div>
            </div>
            <Button onClick={handleSave} disabled={saving} className="mt-2">{saving ? 'Saving...' : editing ? 'Update Fee' : 'Add Fee'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}