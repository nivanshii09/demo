import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Plus, Trash2, Bell, Info, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';

const typeIcons = { info: Info, success: CheckCircle, warning: AlertTriangle, error: XCircle };
const typeColors = { info: 'text-blue-500', success: 'text-emerald-500', warning: 'text-orange-500', error: 'text-red-500' };

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', type: 'info', target_role: 'all' });
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const load = async () => { setLoading(true); setNotifications(await base44.entities.Notification.list('-created_date', 100)); setLoading(false); };
  useEffect(() => { load(); }, []);

  const handleSave = async () => {
    if (!form.title || !form.message) { toast({ title: 'Fill all fields', variant: 'destructive' }); return; }
    setSaving(true);
    await base44.entities.Notification.create(form);
    toast({ title: 'Notification sent' });
    setSaving(false);
    setDialogOpen(false);
    setForm({ title: '', message: '', type: 'info', target_role: 'all' });
    load();
  };

  const handleDelete = async (id) => {
    await base44.entities.Notification.delete(id);
    toast({ title: 'Notification deleted' });
    load();
  };

  return (
    <div>
      <PageHeader title="Notifications" description="Send announcements to students and admins.">
        <Button size="sm" onClick={() => setDialogOpen(true)}><Plus className="w-4 h-4 mr-1" /> New Notification</Button>
      </PageHeader>

      {loading ? (
        <div className="flex items-center justify-center h-32"><div className="w-6 h-6 border-2 border-primary/20 border-t-primary rounded-full animate-spin" /></div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <Bell className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No notifications yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map(n => {
            const Icon = typeIcons[n.type] || Info;
            return (
              <div key={n.id} className="bg-card rounded-xl border border-border p-4 flex items-start gap-4">
                <div className={`mt-0.5 ${typeColors[n.type] || 'text-blue-500'}`}><Icon className="w-5 h-5" /></div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium text-sm">{n.title}</h4>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground capitalize">{n.target_role}</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{n.message}</p>
                  <p className="text-xs text-muted-foreground mt-1">{new Date(n.created_date).toLocaleString()}</p>
                </div>
                <Button variant="ghost" size="icon" className="text-destructive flex-shrink-0" onClick={() => handleDelete(n.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            );
          })}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader><DialogTitle>Send Notification</DialogTitle></DialogHeader>
          <div className="grid gap-4 py-2">
            <div><Label>Title</Label><Input value={form.title} onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))} /></div>
            <div><Label>Message</Label><Textarea value={form.message} onChange={e => setForm(prev => ({ ...prev, message: e.target.value }))} rows={3} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Type</Label>
                <Select value={form.type} onValueChange={v => setForm(prev => ({ ...prev, type: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['info', 'success', 'warning', 'error'].map(t => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Target</Label>
                <Select value={form.target_role} onValueChange={v => setForm(prev => ({ ...prev, target_role: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{['all', 'admin', 'student'].map(r => <SelectItem key={r} value={r} className="capitalize">{r}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            <Button onClick={handleSave} disabled={saving}>{saving ? 'Sending...' : 'Send Notification'}</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}