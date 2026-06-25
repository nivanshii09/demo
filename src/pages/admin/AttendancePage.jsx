import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { CalendarCheck, Save, Users } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';
import DataTable from '@/components/shared/DataTable';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function AttendancePage() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [markings, setMarkings] = useState({});
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const load = async () => {
      const [s, c, a] = await Promise.all([
        base44.entities.Student.list('-name', 200),
        base44.entities.Course.list(),
        base44.entities.Attendance.list('-date', 500),
      ]);
      setStudents(s);
      setCourses(c);
      setAttendance(a);
      setLoading(false);
    };
    load();
  }, []);

  useEffect(() => {
    if (selectedCourse && date) {
      const existing = attendance.filter(a => a.course_id === selectedCourse && a.date === date);
      const map = {};
      existing.forEach(a => { map[a.student_id] = a.status; });
      setMarkings(map);
    }
  }, [selectedCourse, date, attendance]);

  const handleMark = (studentId, status) => {
    setMarkings(prev => ({ ...prev, [studentId]: status }));
  };

  const handleSave = async () => {
    if (!selectedCourse) { toast({ title: 'Select a course first', variant: 'destructive' }); return; }
    setSaving(true);
    const existing = attendance.filter(a => a.course_id === selectedCourse && a.date === date);
    await Promise.all(existing.map(a => base44.entities.Attendance.delete(a.id)));
    const records = Object.entries(markings).map(([student_id, status]) => ({
      student_id, course_id: selectedCourse, date, status
    }));
    if (records.length > 0) {
      await base44.entities.Attendance.bulkCreate(records);
    }
    const fresh = await base44.entities.Attendance.list('-date', 500);
    setAttendance(fresh);
    setSaving(false);
    toast({ title: 'Attendance saved successfully' });
  };

  const historyColumns = [
    { key: 'date', label: 'Date' },
    { key: 'student_id', label: 'Student', render: v => { const s = students.find(st => st.id === v); return s?.name || v; } },
    { key: 'course_id', label: 'Course', render: v => { const c = courses.find(co => co.id === v); return c?.name || v; } },
    { key: 'status', label: 'Status', render: v => <StatusBadge status={v} /> },
  ];

  return (
    <div>
      <PageHeader title="Attendance" description="Mark and manage student attendance." />

      <Tabs defaultValue="mark" className="space-y-6">
        <TabsList>
          <TabsTrigger value="mark">Mark Attendance</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
          <TabsTrigger value="report">Report</TabsTrigger>
        </TabsList>

        <TabsContent value="mark" className="space-y-4">
          <div className="bg-card rounded-2xl border border-border p-6">
            <div className="grid sm:grid-cols-3 gap-4 mb-6">
              <div>
                <Label>Course</Label>
                <Select value={selectedCourse} onValueChange={setSelectedCourse}>
                  <SelectTrigger><SelectValue placeholder="Select course" /></SelectTrigger>
                  <SelectContent>{courses.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Date</Label>
                <Input type="date" value={date} onChange={e => setDate(e.target.value)} />
              </div>
              <div className="flex items-end">
                <Button onClick={handleSave} disabled={saving || !selectedCourse} className="gap-2">
                  <Save className="w-4 h-4" /> {saving ? 'Saving...' : 'Save Attendance'}
                </Button>
              </div>
            </div>

            {selectedCourse && students.length > 0 ? (
              <div className="space-y-2">
                {students.map(s => (
                  <div key={s.id} className="flex items-center justify-between py-3 px-4 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                        {s.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                      </div>
                      <div>
                        <p className="text-sm font-medium">{s.name}</p>
                        <p className="text-xs text-muted-foreground">{s.roll_number}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {['present', 'absent', 'late', 'excused'].map(status => (
                        <button
                          key={status}
                          onClick={() => handleMark(s.id, status)}
                          className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all ${
                            markings[s.id] === status
                              ? status === 'present' ? 'bg-emerald-500 text-white'
                              : status === 'absent' ? 'bg-red-500 text-white'
                              : status === 'late' ? 'bg-orange-500 text-white'
                              : 'bg-blue-500 text-white'
                              : 'bg-muted text-muted-foreground hover:bg-muted-foreground/20'
                          }`}
                        >
                          {status}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">{selectedCourse ? 'No students found' : 'Select a course to mark attendance'}</p>
            )}
          </div>
        </TabsContent>

        <TabsContent value="history">
          <DataTable data={attendance} columns={historyColumns} loading={loading} searchPlaceholder="Search attendance..." />
        </TabsContent>

        <TabsContent value="report" className="space-y-4">
          <div className="bg-card rounded-2xl border border-border p-6">
            <h3 className="font-heading font-semibold mb-4">Attendance Report by Student</h3>
            {students.length > 0 ? (
              <div className="space-y-3">
                {students.map(s => {
                  const studentAtt = attendance.filter(a => a.student_id === s.id);
                  const present = studentAtt.filter(a => a.status === 'present').length;
                  const total = studentAtt.length;
                  const pct = total > 0 ? Math.round((present / total) * 100) : 0;
                  return (
                    <div key={s.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                          {s.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                        </div>
                        <p className="text-sm font-medium">{s.name}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-muted-foreground">{present}/{total} classes</span>
                        <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${pct >= 75 ? 'bg-emerald-500' : pct >= 50 ? 'bg-orange-500' : 'bg-red-500'}`} style={{ width: `${pct}%` }} />
                        </div>
                        <span className={`text-sm font-semibold ${pct >= 75 ? 'text-emerald-600' : pct >= 50 ? 'text-orange-600' : 'text-red-600'}`}>{pct}%</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : <p className="text-muted-foreground text-center py-4">No data yet</p>}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}