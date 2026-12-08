import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    LayoutDashboard, BookOpen, Users, Settings,
    Search, Bell, Plus, Check, Eye, Clock,
    TrendingUp, FileText, LogOut, RefreshCw
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

import "./Dashboard.css";

const AdminDashboard = () => {
    const { user, logout } = useAuth();

    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
    const [updatingId, setUpdatingId] = useState(null);

    const fetchCourses = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/admin/courses", {
                params: { limit: 100 }
            });

            const data =
                response.data.courses ||
                response.data.data ||
                response.data;

            setCourses(Array.isArray(data) ? data : []);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load admin dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCourses();
    }, []);

    // Dashboard statistics from actual courses
    const stats = useMemo(() => ({
        total: courses.length,
        published: courses.filter(c => c.status === "published").length,
        pending: courses.filter(c => c.status === "pending").length,
        drafts: courses.filter(c => c.status === "draft").length
    }), [courses]);

    // Search and status filter
    const filteredCourses = useMemo(() => {
        return courses.filter(course => {
            const matchesSearch =
                course.title?.toLowerCase().includes(search.toLowerCase()) ||
                String(course.instructor?.name || course.instructor || "")
                    .toLowerCase()
                    .includes(search.toLowerCase());

            const matchesFilter =
                filter === "all" || course.status === filter;

            return matchesSearch && matchesFilter;
        });
    }, [courses, search, filter]);

    // Approve course using existing admin API
    const approveCourse = async (courseId) => {
        try {
            setUpdatingId(courseId);

            await api.put(`/admin/courses/${courseId}`, {
                status: "published"
            });

            await fetchCourses();

        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to approve course."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const statusClass = (status) => {
        return `status-badge status-${status}`;
    };

    const getInstructor = (instructor) => {
        if (!instructor) return "Not assigned";

        if (typeof instructor === "object") {
            return instructor.name || "Not assigned";
        }

        return instructor;
    };

    return (
        <div className="dashboard-layout">

            {/* Sidebar */}
            <aside className="dashboard-sidebar">

                <Link to="/" className="dashboard-logo">
                    Skill<span>Nest</span>
                </Link>

                <p className="sidebar-label">ADMIN WORKSPACE</p>

                <nav className="dashboard-nav">

                    <Link
                        to="/admin/dashboard"
                        className="dashboard-nav-item active"
                    >
                        <LayoutDashboard size={19} />
                        Dashboard Overview
                    </Link>

                    <Link
                        to="/catalog"
                        className="dashboard-nav-item"
                    >
                        <BookOpen size={19} />
                        Courses & Workshops
                    </Link>

                    <div className="dashboard-nav-item disabled">
                        <Users size={19} />
                        Students Directory
                    </div>

                    <div className="dashboard-nav-item disabled">
                        <Settings size={19} />
                        Platform Settings
                    </div>

                </nav>

                <div className="sidebar-help">
                    <b>Need help?</b>
                    <p>Manage your SkillNest platform with confidence.</p>
                </div>

                <div className="sidebar-profile">
                    <div className="profile-avatar">
                        {user?.name?.charAt(0)?.toUpperCase() || "A"}
                    </div>

                    <div>
                        <b>{user?.name || "Administrator"}</b>
                        <p>Platform Admin</p>
                    </div>

                    <button onClick={logout} title="Logout">
                        <LogOut size={17} />
                    </button>
                </div>

            </aside>

            {/* Main */}
            <main className="dashboard-main">

                <header className="dashboard-header">

                    <div>
                        <h1>Platform Overview</h1>
                        <p>Welcome back, {user?.name || "Admin"}.</p>
                    </div>

                    <div className="dashboard-header-actions">

                        <div className="dashboard-search">
                            <Search size={17} />
                            <input
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search courses..."
                            />
                        </div>

                        <button
                            className="dashboard-icon-btn"
                            onClick={fetchCourses}
                            title="Refresh"
                        >
                            <RefreshCw size={18} />
                        </button>

                        <Link
                            to="/"
                            className="dashboard-icon-btn"
                            title="Home"
                        >
                            <Eye size={18} />
                        </Link>

                    </div>

                </header>

                <div className="dashboard-content">

                    {/* Introduction */}
                    <div className="dashboard-welcome">
                        <div>
                            <h2>Your platform, at a glance.</h2>
                            <p>
                                Manage courses and monitor your platform's
                                course activity.
                            </p>
                        </div>

                        <span className="dashboard-date">
                            Live Database Statistics
                        </span>
                    </div>

                    {error && (
                        <div className="dashboard-error">
                            {error}
                            <button onClick={fetchCourses}>Retry</button>
                        </div>
                    )}

                    {/* Statistics */}
                    <div className="dashboard-stats-grid">

                        <div className="dashboard-stat-card">
                            <div className="stat-icon purple">
                                <BookOpen />
                            </div>
                            <p>Total Courses</p>
                            <h2>{loading ? "..." : stats.total}</h2>
                            <span>All course records</span>
                        </div>

                        <div className="dashboard-stat-card">
                            <div className="stat-icon green">
                                <Check />
                            </div>
                            <p>Published Courses</p>
                            <h2>{loading ? "..." : stats.published}</h2>
                            <span>Available to students</span>
                        </div>

                        <div className="dashboard-stat-card">
                            <div className="stat-icon orange">
                                <Clock />
                            </div>
                            <p>Pending Review</p>
                            <h2>{loading ? "..." : stats.pending}</h2>
                            <span>Awaiting approval</span>
                        </div>

                        <div className="dashboard-stat-card">
                            <div className="stat-icon blue">
                                <FileText />
                            </div>
                            <p>Draft Courses</p>
                            <h2>{loading ? "..." : stats.drafts}</h2>
                            <span>Not yet published</span>
                        </div>

                    </div>

                    {/* Course status overview */}
                    <section className="dashboard-panel">

                        <div className="panel-heading">
                            <div>
                                <h3>Course Status Overview</h3>
                                <p>Current distribution of your courses</p>
                            </div>
                        </div>

                        <div className="status-overview">

                            {[
                                ["Published", stats.published, "green"],
                                ["Pending", stats.pending, "orange"],
                                ["Draft", stats.drafts, "purple"]
                            ].map(([label, value, color]) => (
                                <div className="status-overview-item" key={label}>
                                    <div className="status-overview-info">
                                        <span>{label}</span>
                                        <b>{loading ? "..." : value}</b>
                                    </div>

                                    <div className="status-progress">
                                        <div
                                            className={color}
                                            style={{
                                                width: `${stats.total
                                                    ? (value / stats.total) * 100
                                                    : 0}%`
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}

                        </div>
                    </section>

                    {/* Course table */}
                    <section className="dashboard-panel">

                        <div className="panel-heading">
                            <div>
                                <h3>Course Management</h3>
                                <p>Review and manage submitted courses.</p>
                            </div>
                        </div>

                        <div className="dashboard-filters">

                            {[
                                ["all", "All Courses"],
                                ["pending", "Pending"],
                                ["published", "Published"],
                                ["draft", "Draft"],
                                ["rejected", "Rejected"]
                            ].map(([value, label]) => (
                                <button
                                    key={value}
                                    onClick={() => setFilter(value)}
                                    className={filter === value ? "selected" : ""}
                                >
                                    {label}
                                </button>
                            ))}

                        </div>

                        <div className="dashboard-table-wrapper">

                            <table className="dashboard-table">

                                <thead>
                                    <tr>
                                        <th>COURSE</th>
                                        <th>INSTRUCTOR</th>
                                        <th>CATEGORY</th>
                                        <th>PRICE</th>
                                        <th>STATUS</th>
                                        <th>ACTIONS</th>
                                    </tr>
                                </thead>

                                <tbody>

                                    {loading ? (
                                        <tr>
                                            <td colSpan="6" className="table-empty">
                                                Loading courses...
                                            </td>
                                        </tr>
                                    ) : filteredCourses.length === 0 ? (
                                        <tr>
                                            <td colSpan="6" className="table-empty">
                                                No courses found.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredCourses.map(course => (
                                            <tr key={course._id}>

                                                <td>
                                                    <div className="table-course">
                                                        <div className="table-course-image">
                                                            {course.thumbnail ? (
                                                                <img
                                                                    src={course.thumbnail}
                                                                    alt=""
                                                                />
                                                            ) : (
                                                                <BookOpen size={18} />
                                                            )}
                                                        </div>
                                                        <b>{course.title}</b>
                                                    </div>
                                                </td>

                                                <td>{getInstructor(course.instructor)}</td>

                                                <td>{course.category || "—"}</td>

                                                <td>
                                                    {Number(course.price) === 0
                                                        ? "Free"
                                                        : `₹${course.price}`}
                                                </td>

                                                <td>
                                                    <span className={statusClass(course.status)}>
                                                        {course.status}
                                                    </span>
                                                </td>

                                                <td>
                                                    <div className="table-actions">

                                                        {course.status === "pending" && (
                                                            <button
                                                                className="approve-btn"
                                                                disabled={updatingId === course._id}
                                                                onClick={() => approveCourse(course._id)}
                                                                title="Approve course"
                                                            >
                                                                <Check size={16} />
                                                            </button>
                                                        )}

                                                        <Link
                                                            to={`/course/${course._id}`}
                                                            title="View course"
                                                        >
                                                            <Eye size={17} />
                                                        </Link>

                                                    </div>
                                                </td>

                                            </tr>
                                        ))
                                    )}

                                </tbody>

                            </table>

                        </div>

                        <div className="table-footer">
                            Showing {filteredCourses.length} courses
                        </div>

                    </section>

                </div>

            </main>

        </div>
    );
};

export default AdminDashboard;