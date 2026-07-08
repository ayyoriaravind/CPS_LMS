import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import LessonView from './pages/LessonView';
import Quiz from './pages/Quiz';
import InstructorDashboard from './pages/InstructorDashboard';
import AdminDashboard from './pages/AdminDashboard';

// Global spin animation used by ProtectedRoute loading state
const globalStyles = `
  @keyframes spin { to { transform: rotate(360deg); } }
  body { background: #0a0a12; }
`;

export default function App() {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: globalStyles }} />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public */}
            <Route path="/login" element={<Login />} />

            {/* Student routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute roles={['STUDENT']}>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            {/* Shared: all authenticated users */}
            <Route
              path="/courses"
              element={
                <ProtectedRoute>
                  <Courses />
                </ProtectedRoute>
              }
            />
            <Route
              path="/courses/:id"
              element={
                <ProtectedRoute>
                  <CourseDetail />
                </ProtectedRoute>
              }
            />

            {/* Student only */}
            <Route
              path="/courses/:courseId/lessons/:lessonId"
              element={
                <ProtectedRoute roles={['STUDENT']}>
                  <LessonView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/quizzes/:id"
              element={
                <ProtectedRoute roles={['STUDENT']}>
                  <Quiz />
                </ProtectedRoute>
              }
            />

            {/* Instructor */}
            <Route
              path="/instructor"
              element={
                <ProtectedRoute roles={['INSTRUCTOR']}>
                  <InstructorDashboard />
                </ProtectedRoute>
              }
            />

            {/* Admin */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={['ADMIN']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />

            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </>
  );
}