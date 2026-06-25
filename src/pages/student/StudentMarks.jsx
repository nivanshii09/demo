import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { FileText } from 'lucide-react';
import PageHeader from '@/components/shared/PageHeader';
import DataTable from '@/components/shared/DataTable';

function calcGPA(marks, courses) {
  if (marks.length === 0) return 0;
  const gradePoints = { 'A+': 4.0, 'A': 3.7, 'B+': 3.3, 'B': 3.0, 'C': 2.0, 'D': 1.0, 'F': 0 };
  let totalCredits = 0;
  let totalPoints = 0;
  marks.forEach(m => {
    const course = courses.find(c => c.id === m.course_id);
    const credits = course?.credits || 3;
    const points = gradePoints[m.grade] || 0;
    totalCredits += credits;
    totalPoints += points * credits;
  });
  return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00';
}

export default function StudentMarks() {
  const [marks, setMarks] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const user = await base44.auth.me();
      const students = await base44.entities.Student.filter({ email: user.email });
      if (students[0]) {
        const [m, c] = await Promise.all([
          base44.entities.Mark.filter({ student_id: students[0].id }),
          base44.entities.Course.list(),
        ]);
        setMarks(m);
        setCourses(c);
      }
      setLoading(false);
    };
    load();
  }, []);

  const cgpa = calcGPA(marks, courses);

  const columns = [
    { key: 'course_id', label: 'Course', render: v => courses.find(c => c.id === v)?.name || '—' },
    { key: 'exam_type', label: 'Exam', render: v => <span className="capitalize">{v}</span> },
    { key: 'marks_obtained', label: 'Marks', render: (v, row) => `${v}/${row.total_marks}` },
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
      <PageHeader title="My Marks & Grades" description={`CGPA: ${cgpa}`} />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-card rounded-xl border border-border p-4 text-center">
          <p className="text-2xl font-heading font-bold text-primary">{cgpa}</p>
          <p className="text-xs text-muted-foreground">CGPA</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 text-center">
          <p className="text-2xl font-heading font-bold">{marks.length}</p>
          <p className="text-xs text-muted-foreground">Exams</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 text-center">
          <p className="text-2xl font-heading font-bold text-emerald-600">{marks.filter(m => m.grade === 'A+' || m.grade === 'A').length}</p>
          <p className="text-xs text-muted-foreground">A Grades</p>
        </div>
        <div className="bg-card rounded-xl border border-border p-4 text-center">
          <p className="text-2xl font-heading font-bold">
            {marks.length > 0 ? Math.round(marks.reduce((s, m) => s + (m.marks_obtained / m.total_marks * 100), 0) / marks.length) : 0}%
          </p>
          <p className="text-xs text-muted-foreground">Average</p>
        </div>
      </div>

      <DataTable data={marks} columns={columns} loading={loading} searchPlaceholder="Search marks..." />
    </div>
  );
}