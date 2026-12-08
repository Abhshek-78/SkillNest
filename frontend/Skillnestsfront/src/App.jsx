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
function DashboardPlaceholder({ title }) {
  return (
    <div style={{ padding: "40px" }}>
      <h1>{title}</h1>
      <p>Dashboard development is coming next.</p>
    </div>
  );
}

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) {
    return <div>Loading SkillNest...</div>;
  }

  const homeRedirect = user
    ? user.role === "admin"
      ? "/admin/dashboard"
      : "/student/dashboard"
    : "/login";

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />

      <Route path="/register" element={<Register />} />
      <Route path="/catalog" element={<ExploreCatalog />} />
      <Route element={<ProtectedRoute allowedRole="admin" />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Route>

      <Route element={<ProtectedRoute allowedRole="student" />}>
        <Route path="/dashboard" element={<StudentDashboard />} />
      </Route>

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
