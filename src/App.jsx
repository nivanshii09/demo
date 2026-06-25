import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from '@/components/ProtectedRoute';

import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';

import Landing from '@/pages/Landing';
import DashboardLayout from '@/components/layout/DashboardLayout';

import AdminDashboard from '@/pages/admin/AdminDashboard';
import StudentsPage from '@/pages/admin/StudentsPage';
import CoursesPage from '@/pages/admin/CoursesPage';
import AttendancePage from '@/pages/admin/AttendancePage';
import MarksPage from '@/pages/admin/MarksPage';
import FeesPage from '@/pages/admin/FeesPage';
import NotificationsPage from '@/pages/admin/NotificationsPage';

import StudentDashboard from '@/pages/student/StudentDashboard';
import StudentCourses from '@/pages/student/StudentCourses';
import StudentAttendance from '@/pages/student/StudentAttendance';
import StudentMarks from '@/pages/student/StudentMarks';
import StudentFees from '@/pages/student/StudentFees';
import StudentProfile from '@/pages/student/StudentProfile';

import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';

function AdminLayout() {
  const [user, setUser] = useState(null);
  useEffect(() => { base44.auth.me().then(setUser); }, []);
  return <DashboardLayout role="admin" user={user} />;
}

function StudentLayout() {
  const [user, setUser] = useState(null);
  useEffect(() => { base44.auth.me().then(setUser); }, []);
  return <DashboardLayout role="student" user={user} />;
}

function RoleRedirect() {
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(null);
  useEffect(() => {
    base44.auth.me().then(user => { setRole(user.role); setLoading(false); });
  }, []);
  if (loading) return <div className="fixed inset-0 flex items-center justify-center"><div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div></div>;
  if (role === 'admin') return <Navigate to="/admin" replace />;
  return <Navigate to="/student" replace />;
}

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route path="/dashboard" element={<RoleRedirect />} />

        <Route element={<AdminLayout />}>
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/students" element={<StudentsPage />} />
          <Route path="/admin/courses" element={<CoursesPage />} />
          <Route path="/admin/attendance" element={<AttendancePage />} />
          <Route path="/admin/marks" element={<MarksPage />} />
          <Route path="/admin/fees" element={<FeesPage />} />
          <Route path="/admin/notifications" element={<NotificationsPage />} />
        </Route>

        <Route element={<StudentLayout />}>
          <Route path="/student" element={<StudentDashboard />} />
          <Route path="/student/courses" element={<StudentCourses />} />
          <Route path="/student/attendance" element={<StudentAttendance />} />
          <Route path="/student/marks" element={<StudentMarks />} />
          <Route path="/student/fees" element={<StudentFees />} />
          <Route path="/student/profile" element={<StudentProfile />} />
        </Route>
      </Route>

      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};


function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <ScrollToTop />
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App