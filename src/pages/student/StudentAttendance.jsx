import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { CalendarCheck } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';
import DataTable from '@/components/shared/DataTable';

export default function StudentAttendance() {
  const [attendance, setAttendance] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const user = await base44.auth.me();
      const students = await base44.entities.Student.filter({ email: user.email });
      if (students[0]) {
        const [a, c] = await Promise.all([
          base44.entities.Attendance.filter({ student_id: students[0].id }),
          base44.entities.Course.list(),
        ]);
        setAttendance(a);
        setCourses(c);
      }
      setLoading(false);
    };
    load();
  }, []);

  const presentCount = attendance.filter(a => a.status === 'present').length;
  const totalCount = attendance.length;
  const pct = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  const columns = [
    { key: 'date', label: 'Date' },
    { key: 'course_id', label: 'Course', render: v => courses.find(c => c.id === v)?.name || '—' },
    { key: 'status', label: 'Status', render: v => <StatusBadge status={v} /> },
  ];

  return (
    <div>
      <PageHeader title="My Attendance" description={`${presentCount}/${totalCount} classes attended (${pct}%)`} />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Present', count: attendance.filter(a => a.status === 'present').length, color: 'text-emerald-600' },
          { label: 'Absent', count: attendance.filter(a => a.status === 'absent').length, color: 'text-red-600' },
          { label: 'Late', count: attendance.filter(a => a.status === 'late').length, color: 'text-orange-600' },
          { label: 'Excused', count: attendance.filter(a => a.status === 'excused').length, color: 'text-blue-600' },
        ].map(s => (
          <div key={s.label} className="bg-card rounded-xl border border-border p-4 text-center">
            <p className={`text-2xl font-heading font-bold ${s.color}`}>{s.count}</p>
            <p className="text-xs text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Per-course breakdown */}
      <div className="bg-card rounded-2xl border border-border p-6 mb-6">
        <h3 className="font-heading font-semibold mb-4">By Course</h3>
        <div className="space-y-3">
          {courses.map(c => {
            const courseAtt = attendance.filter(a => a.course_id === c.id);
            const cp = courseAtt.filter(a => a.status === 'present').length;
            const ct = courseAtt.length;
            if (ct === 0) return null;
            const cpct = Math.round((cp / ct) * 100);
            return (
              <div key={c.id} className="flex items-center justify-between">
                <span className="text-sm font-medium">{c.name}</span>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-muted-foreground">{cp}/{ct}</span>
                  <div className="w-24 h-2 bg-muted rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${cpct >= 75 ? 'bg-emerald-500' : cpct >= 50 ? 'bg-orange-500' : 'bg-red-500'}`} style={{ width: `${cpct}%` }} />
                  </div>
                  <span className="text-sm font-semibold w-10 text-right">{cpct}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <DataTable data={attendance} columns={columns} loading={loading} searchPlaceholder="Search attendance..." />
    </div>
  );
}