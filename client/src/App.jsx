import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import DashboardLayout from './layouts/DashboardLayout';
import SuperAdminDashboard from './pages/SuperAdminDashboard';
import Schools from './pages/Schools';
import Users from './pages/Users';
import Reports from './pages/Reports';
import SchoolAdminDashboard from './pages/SchoolAdminDashboard';
import StudentPortalLogin from './pages/StudentPortalLogin';
import StudentPortal from './pages/StudentPortal';
import ParentPortal from './pages/ParentPortal';
import Teachers from './pages/Teachers';
import Students from './pages/Students';
import Attendance from './pages/Attendance';
import Timetable from './pages/Timetable';
import TeacherPortal from './pages/TeacherPortal';
import Classes from './pages/Classes';
import Settings from './pages/Settings';
import Announcements from './pages/Announcements';
import Discipline from './pages/Discipline';
import Grades from './pages/Grades';
import Fees from './pages/Fees';
import './index.css';

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/unauthorized" />;

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/unauthorized" element={
        <div className="p-10 text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Unauthorized Access</h1>
          <p className="text-gray-800">You do not have permission to view this page.</p>
          <p className="text-sm text-gray-500 mt-4">Current Role: {useAuth().user?.role || 'None'}</p>
        </div>
      } />

      {/* Super Admin Routes */}
      <Route
        path="/super-admin"
        element={
          <ProtectedRoute allowedRoles={['super_admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<SuperAdminDashboard />} />
        <Route path="schools" element={<Schools />} />
        <Route path="users" element={<Users />} />
        <Route path="reports" element={<Reports />} />
        <Route path="fees" element={<Fees />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* School Admin Routes */}
      <Route
        path="/school-admin"
        element={
          <ProtectedRoute allowedRoles={['school_admin']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<SchoolAdminDashboard />} />
        <Route path="teachers" element={<Teachers />} />
        <Route path="students" element={<Students />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="timetable" element={<Timetable />} />
        <Route path="classes" element={<Classes />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="discipline" element={<Discipline />} />
        <Route path="grades" element={<Grades />} />
        <Route path="fees" element={<Fees />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Student/Parent Portal Routes */}
      <Route
        path="/student-portal"
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <StudentPortal />
          </ProtectedRoute>
        }
      />
      <Route
        path="/parent-portal"
        element={
          <ProtectedRoute allowedRoles={['parent']}>
            <ParentPortal />
          </ProtectedRoute>
        }
      />

      {/* Teacher Portal Route */}
      <Route
        path="/teacher-portal"
        element={
          <ProtectedRoute allowedRoles={['teacher']}>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<TeacherPortal />} />
        <Route path="grades" element={<Grades />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
