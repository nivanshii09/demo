import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Camera, Save, User } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';

export default function StudentProfile() {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const load = async () => {
      const user = await base44.auth.me();
      const students = await base44.entities.Student.filter({ email: user.email });
      if (students[0]) {
        setStudent(students[0]);
        setForm({ phone: students[0].phone || '', address: students[0].address || '', guardian_name: students[0].guardian_name || '', guardian_phone: students[0].guardian_phone || '' });
      }
      setLoading(false);
    };
    load();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    await base44.entities.Student.update(student.id, form);
    setStudent(prev => ({ ...prev, ...form }));
    setEditing(false);
    setSaving(false);
    toast({ title: 'Profile updated successfully' });
  };

  const handlePhoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    await base44.entities.Student.update(student.id, { photo_url: file_url });
    setStudent(prev => ({ ...prev, photo_url: file_url }));
    toast({ title: 'Photo updated' });
  };

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" /></div>;

  if (!student) return (
    <div className="text-center py-20">
      <User className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-30" />
      <h2 className="font-heading font-semibold text-lg mb-2">Profile Not Found</h2>
      <p className="text-muted-foreground text-sm">Contact your administrator.</p>
    </div>
  );

  return (
    <div>
      <PageHeader title="My Profile" description="View and update your personal information." />

      <div className="max-w-2xl">
        <div className="bg-card rounded-2xl border border-border p-6 mb-6">
          <div className="flex items-center gap-6 mb-6">
            <div className="relative">
              {student.photo_url ? (
                <img src={student.photo_url} alt={student.name} className="w-20 h-20 rounded-full object-cover" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center font-heading font-bold text-primary text-2xl">
                  {student.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
              )}
              <label className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center cursor-pointer shadow-lg hover:scale-110 transition-transform">
                <Camera className="w-3.5 h-3.5" />
                <input type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
              </label>
            </div>
            <div>
              <h2 className="font-heading font-bold text-xl">{student.name}</h2>
              <p className="text-sm text-muted-foreground">{student.roll_number} · {student.department}</p>
              <StatusBadge status={student.status || 'active'} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            {[
              ['Email', student.email],
              ['Department', student.department],
              ['Semester', student.semester],
              ['Gender', student.gender || '—'],
              ['Date of Birth', student.date_of_birth || '—'],
            ].map(([label, value]) => (
              <div key={label} className="py-2">
                <p className="text-muted-foreground text-xs mb-0.5">{label}</p>
                <p className="font-medium">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-card rounded-2xl border border-border p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading font-semibold">Editable Information</h3>
            {!editing ? (
              <Button variant="outline" size="sm" onClick={() => setEditing(true)}>Edit</Button>
            ) : (
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>Cancel</Button>
                <Button size="sm" onClick={handleSave} disabled={saving}><Save className="w-4 h-4 mr-1" /> {saving ? 'Saving...' : 'Save'}</Button>
              </div>
            )}
          </div>
          <div className="grid gap-4">
            <div><Label>Phone</Label><Input disabled={!editing} value={form.phone} onChange={e => setForm(prev => ({ ...prev, phone: e.target.value }))} /></div>
            <div><Label>Address</Label><Input disabled={!editing} value={form.address} onChange={e => setForm(prev => ({ ...prev, address: e.target.value }))} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div><Label>Guardian Name</Label><Input disabled={!editing} value={form.guardian_name} onChange={e => setForm(prev => ({ ...prev, guardian_name: e.target.value }))} /></div>
              <div><Label>Guardian Phone</Label><Input disabled={!editing} value={form.guardian_phone} onChange={e => setForm(prev => ({ ...prev, guardian_phone: e.target.value }))} /></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}