import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { motion } from 'framer-motion';
import { BookOpen, Clock, Award } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import StatusBadge from '@/components/shared/StatusBadge';

export default function StudentCourses() {
  const [enrollments, setEnrollments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const user = await base44.auth.me();
      const students = await base44.entities.Student.filter({ email: user.email });
      if (students[0]) {
        const [e, c] = await Promise.all([
          base44.entities.Enrollment.filter({ student_id: students[0].id }),
          base44.entities.Course.list(),
        ]);
        setEnrollments(e);
        setCourses(c);
      }
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" /></div>;

  const enrolledCourses = enrollments.map(e => {
    const course = courses.find(c => c.id === e.course_id);
    return course ? { ...course, enrollment: e } : null;
  }).filter(Boolean);

  return (
    <div>
      <PageHeader title="My Courses" description={`${enrolledCourses.length} courses enrolled`} />

      {enrolledCourses.length === 0 ? (
        <div className="text-center py-16 text-muted-foreground">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>You are not enrolled in any courses yet.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {enrolledCourses.map((c, i) => (
            <motion.div key={c.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
              className="bg-card rounded-2xl border border-border p-5 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-primary" />
                </div>
                <StatusBadge status={c.enrollment?.status || 'active'} />
              </div>
              <h3 className="font-heading font-semibold mb-1">{c.name}</h3>
              <p className="text-sm text-muted-foreground mb-3">{c.code}</p>
              <div className="flex items-center gap-4 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> Sem {c.semester}</span>
                <span className="flex items-center gap-1"><Award className="w-3 h-3" /> {c.credits} Credits</span>
              </div>
              {c.faculty && <p className="text-xs text-muted-foreground mt-2">Faculty: {c.faculty}</p>}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}