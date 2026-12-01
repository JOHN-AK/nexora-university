import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';

// Layouts
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import FacultyLayout from './layouts/FacultyLayout';
import StudentLayout from './layouts/StudentLayout';

// Public Pages
import HomePage from './pages/public/HomePage';
import LoginPage from './pages/public/LoginPage';
import ActivateAccountPage from './pages/public/ActivateAccountPage';
import ProgramsPage from './pages/public/ProgramsPage';
import AboutPage from './pages/public/AboutPage';
import ContactPage from './pages/public/ContactPage';

// Role Dashboards
import AdminDashboard from './pages/admin/AdminDashboard';
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import StudentDashboard from './pages/student/StudentDashboard';

// Admin Pages
import StudentsList from './pages/admin/StudentsList';
import StudentDetails from './pages/admin/StudentDetails';
import CreateStudent from './pages/admin/CreateStudent';
import FacultyList from './pages/admin/FacultyList';
import CreateFaculty from './pages/admin/CreateFaculty';
import DepartmentsPage from './pages/admin/DepartmentsPage';
import CreateDepartment from './pages/admin/CreateDepartment';
import CoursesPage from './pages/admin/CoursesPage';
import CreateCourse from './pages/admin/CreateCourse';
import SubjectsPage from './pages/admin/SubjectsPage';
import CreateSubject from './pages/admin/CreateSubject';
import AdminAuditLogs from './pages/admin/AdminAuditLogs';
import AdminSecurityDashboard from './pages/admin/AdminSecurityDashboard';
import AdminBulkImport from './pages/admin/AdminBulkImport';
import AdminAttendance from './pages/admin/AdminAttendance';
import AdminTimetable from './pages/admin/AdminTimetable';
import AdminAnnouncements from './pages/admin/AdminAnnouncements';

// Faculty Pages
import FacultyAnnouncements from './pages/faculty/FacultyAnnouncements';
import FacultyTimetable from './pages/faculty/FacultyTimetable';
import FacultyAttendance from './pages/faculty/FacultyAttendance';
import FacultyClasses from './pages/faculty/FacultyClasses';
import FacultyStudentsDirectory from './pages/faculty/FacultyStudentsDirectory';
import FacultyProfile from './pages/faculty/FacultyProfile';
import FacultyMarks from './pages/faculty/FacultyMarks';

// Student Pages
import StudentAnnouncements from './pages/student/StudentAnnouncements';
import StudentTimetable from './pages/student/StudentTimetable';
import StudentResults from './pages/student/StudentResults';
import StudentFees from './pages/student/StudentFees';
import StudentEnrollment from './pages/student/StudentEnrollment';
import StudentExaminationTimetable from './pages/student/StudentExaminationTimetable';
import StudentAttendance from './pages/student/StudentAttendance';
import StudentProfile from './pages/student/StudentProfile';

// Admin Examinations & Results
import AdminExaminations from './pages/admin/AdminExaminations';
import AdminResults from './pages/admin/AdminResults';
import AdminFees from './pages/admin/AdminFees';

/**
 * Main Application Routing Component
 * Following blueprint Section 4 - multi-page nested routing
 */
function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Website Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/courses" element={<ProgramsPage />} />
          <Route path="/departments" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
        </Route>

        {/* Common Login & Activation (Outside Layout for clean focused view) */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/activate" element={<ActivateAccountPage />} />

        {/* Admin Application Routes (RBAC Protected) */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="students" element={<StudentsList />} />
          <Route path="students/:id" element={<StudentDetails />} />
          <Route path="students/new" element={<CreateStudent />} />
          <Route path="faculty" element={<FacultyList />} />
          <Route path="faculty/new" element={<CreateFaculty />} />
          <Route path="departments" element={<DepartmentsPage />} />
          <Route path="departments/new" element={<CreateDepartment />} />
          <Route path="courses" element={<CoursesPage />} />
          <Route path="courses/new" element={<CreateCourse />} />
          <Route path="subjects" element={<SubjectsPage />} />
          <Route path="subjects/new" element={<CreateSubject />} />
          <Route path="attendance" element={<AdminAttendance />} />
          <Route path="examinations" element={<AdminExaminations />} />
          <Route path="results" element={<AdminResults />} />
          <Route path="fees" element={<AdminFees />} />
          <Route path="timetable" element={<AdminTimetable />} />
          <Route path="announcements" element={<AdminAnnouncements />} />
          <Route path="accounts/import" element={<AdminBulkImport />} />
          <Route path="audit-logs" element={<AdminAuditLogs />} />
          <Route path="security" element={<AdminSecurityDashboard />} />
        </Route>

        {/* Faculty Application Routes (RBAC Protected) */}
        <Route
          path="/faculty"
          element={
            <ProtectedRoute allowedRoles={['faculty']}>
              <FacultyLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/faculty/dashboard" replace />} />
          <Route path="dashboard" element={<FacultyDashboard />} />
          <Route path="classes" element={<FacultyClasses />} />
          <Route path="students" element={<FacultyStudentsDirectory />} />
          <Route path="attendance" element={<FacultyAttendance />} />
          <Route path="timetable" element={<FacultyTimetable />} />
          <Route path="marks" element={<FacultyMarks />} />
          <Route path="announcements" element={<FacultyAnnouncements />} />
          <Route path="profile" element={<FacultyProfile />} />
        </Route>

        {/* Student Application Routes (RBAC Protected) */}
        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRoles={['student']}>
              <StudentLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/student/dashboard" replace />} />
          <Route path="dashboard" element={<StudentDashboard />} />
          <Route path="enrollment" element={<StudentEnrollment />} />
          <Route path="examinations" element={<StudentExaminationTimetable />} />
          <Route path="profile" element={<StudentProfile />} />
          <Route path="attendance" element={<StudentAttendance />} />
          <Route path="results" element={<StudentResults />} />
          <Route path="timetable" element={<StudentTimetable />} />
          <Route path="fees" element={<StudentFees />} />
          <Route path="announcements" element={<StudentAnnouncements />} />
        </Route>

        {/* Fallback 404 Route */}
        <Route
          path="*"
          element={
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
              <div className="text-center">
                <h1 className="text-6xl font-bold text-gray-900">404</h1>
                <p className="mt-2 text-lg text-gray-600">The page you requested could not be found.</p>
                <a
                  href="/"
                  className="mt-6 inline-block px-6 py-2.5 rounded-lg bg-blue-600 text-white font-medium text-sm"
                >
                  Return to Home
                </a>
              </div>
            </div>
          }
        />
      </Routes>
    </AuthProvider>
  );
}

export default App;
