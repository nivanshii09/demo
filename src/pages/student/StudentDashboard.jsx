import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { BookOpen, CalendarCheck, FileText, DollarSign, TrendingUp, User } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import StatCard from '@/components/shared/StatCard';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';

export default function StudentDashboard() {
  const [student, setStudent] = useState(null);
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [marks, setMarks] = useState([]);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const user = await base44.auth.me();
      const students = await base44.entities.Student.filter({ email: user.email });
      const myStudent = students[0];
      setStudent(myStudent);
      if (myStudent) {
        const [e, c, a, m, f] = await Promise.all([
          base44.entities.Enrollment.filter({ student_id: myStudent.id }),
          base44.entities.Course.list(),
          base44.entities.Attendance.filter({ student_id: myStudent.id }),
          base44.entities.Mark.filter({ student_id: myStudent.id }),
          base44.entities.Fee.filter({ student_id: myStudent.id }),
        ]);
        setEnrollments(e);
        setCourses(c);
        setAttendance(a);
        setMarks(m);
        setFees(f);
      }
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" /></div>;

  if (!student) return (
    <div className="text-center py-20">
      <User className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-30" />
      <h2 className="font-heading font-semibold text-lg mb-2">Profile Not Found</h2>
      <p className="text-muted-foreground text-sm">Your student profile has not been set up yet. Please contact your administrator.</p>
    </div>
  );

  const presentCount = attendance.filter(a => a.status === 'present').length;
  const attendanceRate = attendance.length > 0 ? Math.round((presentCount / attendance.length) * 100) : 0;
  const totalFees = fees.reduce((sum, f) => sum + (f.amount || 0), 0);
  const paidFees = fees.filter(f => f.status === 'paid').reduce((sum, f) => sum + (f.amount || 0), 0);

  const gradeData = marks.map(m => ({
    name: courses.find(c => c.id === m.course_id)?.code || '?',
    marks: m.marks_obtained,
    total: m.total_marks,
  }));

  return (
    <div>
      <PageHeader title={`Welcome, ${student.name}`} description={`${student.department} · Semester ${student.semester}`} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Enrolled Courses" value={enrollments.length} icon={BookOpen} color="blue" index={0} />
        <StatCard title="Attendance Rate" value={`${attendanceRate}%`} icon={CalendarCheck} color="green" index={1} />
        <StatCard title="Exams Taken" value={marks.length} icon={FileText} color="purple" index={2} />
        <StatCard title="Fees Pending" value={`$${(totalFees - paidFees).toLocaleString()}`} icon={DollarSign} color="orange" index={3} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-card rounded-2xl border border-border p-6">
          <h3 className="font-heading font-semibold mb-4">My Marks</h3>
          {gradeData.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={gradeData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="name" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip />
                <Bar dataKey="marks" fill="hsl(221, 83%, 53%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p className="text-center text-muted-foreground py-8">No marks data yet</p>}
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-card rounded-2xl border border-border p-6">
          <h3 className="font-heading font-semibold mb-4">Fee Summary</h3>
          <div className="space-y-3">
            {fees.length > 0 ? fees.slice(0, 5).map(f => (
              <div key={f.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <p className="text-sm font-medium capitalize">{f.fee_type}</p>
                  <p className="text-xs text-muted-foreground">Due: {f.due_date || '—'}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-sm">${f.amount}</span>
                  <StatusBadge status={f.status} />
                </div>
              </div>
            )) : <p className="text-center text-muted-foreground py-4">No fee records</p>}
          </div>
        </motion.div>
      </div>
    </div>
  );
}