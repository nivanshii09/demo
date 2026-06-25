import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { Users, BookOpen, CalendarCheck, DollarSign, TrendingUp, Clock, AlertCircle, UserPlus } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import StatCard from '@/components/shared/StatCard';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';

export default function AdminDashboard() {
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [fees, setFees] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const [s, c, a, f] = await Promise.all([
        base44.entities.Student.list('-created_date', 50),
        base44.entities.Course.list(),
        base44.entities.Attendance.list('-date', 50),
        base44.entities.Fee.list('-created_date', 50),
      ]);
      setStudents(s);
      setCourses(c);
      setAttendance(a);
      setFees(f);
      setLoading(false);
    };
    load();
  }, []);

  const totalFees = fees.reduce((sum, f) => sum + (f.amount || 0), 0);
  const paidFees = fees.filter(f => f.status === 'paid').reduce((sum, f) => sum + (f.amount || 0), 0);
  const pendingFees = totalFees - paidFees;
  const attendanceRate = attendance.length > 0
    ? Math.round((attendance.filter(a => a.status === 'present').length / attendance.length) * 100)
    : 0;

  const deptData = ['Computer Science', 'Electrical Engineering', 'Mechanical Engineering', 'Civil Engineering', 'Business Administration'].map(dept => ({
    name: dept.split(' ')[0],
    students: students.filter(s => s.department === dept).length,
  })).filter(d => d.students > 0);

  const feeStatusData = [
    { name: 'Paid', value: fees.filter(f => f.status === 'paid').length, color: '#10b981' },
    { name: 'Pending', value: fees.filter(f => f.status === 'pending').length, color: '#f59e0b' },
    { name: 'Overdue', value: fees.filter(f => f.status === 'overdue').length, color: '#ef4444' },
  ].filter(d => d.value > 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader title="Admin Dashboard" description="Overview of your institution's key metrics." />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard title="Total Students" value={students.length} icon={Users} color="blue" index={0} />
        <StatCard title="Total Courses" value={courses.length} icon={BookOpen} color="purple" index={1} />
        <StatCard title="Attendance Rate" value={`${attendanceRate}%`} icon={CalendarCheck} color="green" index={2} />
        <StatCard title="Fees Collected" value={`$${paidFees.toLocaleString()}`} icon={DollarSign} color="orange" index={3} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCard title="Pending Fees" value={`$${pendingFees.toLocaleString()}`} icon={AlertCircle} color="red" index={4} />
        <StatCard title="Recent Registrations" value={students.filter(s => {
          const d = new Date(s.created_date);
          const week = new Date();
          week.setDate(week.getDate() - 7);
          return d >= week;
        }).length} icon={UserPlus} color="green" index={5} />
        <StatCard title="Attendance Records" value={attendance.length} icon={Clock} color="blue" index={6} />
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mb-8">
        {/* Department Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-card rounded-2xl border border-border p-6">
          <h3 className="font-heading font-semibold mb-4">Students by Department</h3>
          {deptData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={deptData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis dataKey="name" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip />
                <Bar dataKey="students" fill="hsl(221, 83%, 53%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[250px] text-muted-foreground text-sm">No student data yet</div>
          )}
        </motion.div>

        {/* Fee Status Pie */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="bg-card rounded-2xl border border-border p-6">
          <h3 className="font-heading font-semibold mb-4">Fee Collection Status</h3>
          {feeStatusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={feeStatusData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={5} dataKey="value">
                  {feeStatusData.map((entry, index) => <Cell key={index} fill={entry.color} />)}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[250px] text-muted-foreground text-sm">No fee data yet</div>
          )}
          <div className="flex justify-center gap-4 mt-2">
            {feeStatusData.map((d, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }} />
                <span className="text-xs text-muted-foreground">{d.name} ({d.value})</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Recent Students */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="bg-card rounded-2xl border border-border p-6">
        <h3 className="font-heading font-semibold mb-4">Recent Student Registrations</h3>
        {students.length > 0 ? (
          <div className="space-y-3">
            {students.slice(0, 5).map(s => (
              <div key={s.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center font-heading font-bold text-primary text-sm">
                    {s.name?.split(' ').map(n => n[0]).join('').slice(0, 2)}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.roll_number} · {s.department}</p>
                  </div>
                </div>
                <StatusBadge status={s.status || 'active'} />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground text-center py-4">No students registered yet</p>
        )}
      </motion.div>
    </div>
  );
}