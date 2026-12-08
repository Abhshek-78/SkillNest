import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Home from "./pages/public/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import ProtectedRoute from "./components/common/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import ExploreCatalog from "./pages/public/ExploreCatalog";
import CourseDetails from "./pages/public/CourseDetails";
import AdminDashboard from "./pages/admin/AdminDashboard";
import StudentDashboard from "./pages/student/StudentDashboard";
import StudentLearning from "./pages/student/StudentLearning";
import AdminCourseManagement from "./pages/admin/AdminCourseManagement";

function AppRoutes() {
  const { loading } = useAuth();

  if (loading) {
    return <div>Loading SkillNest...</div>;
  }

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />
      <Route path="/catalog" element={<ExploreCatalog />} />
      <Route element={<ProtectedRoute allowedRole="admin" />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/courses" element={<AdminCourseManagement />} />
      </Route>

      <Route element={<ProtectedRoute allowedRole="student" />}>
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/learn/:enrollmentId" element={<StudentLearning />} />
      </Route>

      <Route
        path="/dashboard"
        element={<Navigate to="/student/dashboard" replace />}
      />

      <Route path="/course/:id" element={<CourseDetails />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
