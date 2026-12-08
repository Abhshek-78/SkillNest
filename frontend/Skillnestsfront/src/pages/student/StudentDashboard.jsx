import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    BookOpen, Clock, CheckCircle, TrendingUp,
    PlayCircle, ArrowRight, GraduationCap,
    RefreshCw, LogOut
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import BrandLogo from "../../components/common/BrandLogo";

import "../admin/Dashboard.css";
import "./StudentDashboard.css";

const StudentDashboard = () => {
    const { user, logout } = useAuth();

    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/dashboard");

            setDashboard(
                response.data.dashboard || response.data.data
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboard();
    }, []);

    const statistics = dashboard?.statistics || {};

    const continueLearning = dashboard?.continueLearning;

    const recentActivity = dashboard?.recentActivity || [];

    const getCourse = (item) => {
        return item?.course || {};
    };

    const getProgress = (item) => {
        return Math.min(100, Math.max(0, Number(item?.progress || 0)));
    };

    const getCourseLink = (item) => {
    const enrollmentId = item?.enrollmentId || item?._id;

    return enrollmentId
        ? `/learn/${enrollmentId}`
        : "/dashboard";
    };

    return (
        <div className="dashboard-layout">

            {/* Sidebar */}
            <aside className="dashboard-sidebar">

                <BrandLogo className="dashboard-logo" />

                <p className="sidebar-label">STUDENT WORKSPACE</p>

                <nav className="dashboard-nav">

                    <Link
                        to="/dashboard"
                        className="dashboard-nav-item active"
                    >
                        <TrendingUp size={19} />
                        My Dashboard
                    </Link>

                    <Link
                        to="/catalog"
                        className="dashboard-nav-item"
                    >
                        <BookOpen size={19} />
                        Explore Courses
                    </Link>

                </nav>

                <div className="sidebar-help">
                    <b>Keep learning!</b>
                    <p>Small progress every day leads to big results.</p>
                    <Link to="/catalog">
                        Explore courses →
                    </Link>
                </div>

                <div className="sidebar-profile">

                    <div className="profile-avatar">
                        {user?.name?.charAt(0)?.toUpperCase() || "S"}
                    </div>

                    <div>
                        <b>{user?.name || "Student"}</b>
                        <p>Student Account</p>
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
                        <h1>My Learning Dashboard</h1>
                        <p>Track your learning journey.</p>
                    </div>

                    <div className="dashboard-header-actions">

                        <button
                            className="dashboard-icon-btn"
                            onClick={fetchDashboard}
                            title="Refresh"
                        >
                            <RefreshCw size={18} />
                        </button>

                        <Link
                            to="/catalog"
                            className="student-explore-btn"
                        >
                            Explore Courses
                        </Link>

                    </div>

                </header>

                <div className="dashboard-content">

                    {/* Welcome */}
                    <div className="student-welcome">

                        <div>
                            <h2>
                                Welcome back, {user?.name || "Student"}!
                            </h2>

                            <p>
                                Continue learning and make progress
                                toward your goals.
                            </p>
                        </div>

                        <div className="student-welcome-icon">
                            <GraduationCap size={45} />
                        </div>

                    </div>

                    {error && (
                        <div className="dashboard-error">
                            {error}
                            <button onClick={fetchDashboard}>Retry</button>
                        </div>
                    )}

                    {/* Statistics */}
                    <div className="dashboard-stats-grid">

                        <div className="dashboard-stat-card">
                            <div className="stat-icon purple">
                                <BookOpen />
                            </div>

                            <p>Total Courses</p>
                            <h2>
                                {loading ? "..." : statistics.totalCourses || 0}
                            </h2>

                            <span>Courses enrolled</span>
                        </div>

                        <div className="dashboard-stat-card">
                            <div className="stat-icon blue">
                                <Clock />
                            </div>

                            <p>Active Courses</p>
                            <h2>
                                {loading ? "..." : statistics.activeCourses || 0}
                            </h2>

                            <span>Currently learning</span>
                        </div>

                        <div className="dashboard-stat-card">
                            <div className="stat-icon green">
                                <CheckCircle />
                            </div>

                            <p>Completed Courses</p>
                            <h2>
                                {loading ? "..." : statistics.completedCourses || 0}
                            </h2>

                            <span>Successfully completed</span>
                        </div>

                        <div className="dashboard-stat-card">
                            <div className="stat-icon orange">
                                <TrendingUp />
                            </div>

                            <p>Overall Progress</p>
                            <h2>
                                {loading
                                    ? "..."
                                    : `${Math.round(statistics.overallProgress || 0)}%`}
                            </h2>

                            <span>Across your courses</span>
                        </div>

                    </div>

                    {/* Continue Learning */}
                    <section className="dashboard-panel">

                        <div className="panel-heading">
                            <div>
                                <h3>Continue Learning</h3>
                                <p>Pick up where you left off.</p>
                            </div>
                        </div>

                        {loading ? (
                            <p className="student-empty">
                                Loading your course...
                            </p>
                        ) : continueLearning ? (

                            <div className="continue-learning-card">

                                <div className="continue-course-image">
                                    {getCourse(continueLearning).thumbnail ? (
                                        <img
                                            src={getCourse(continueLearning).thumbnail}
                                            alt=""
                                        />
                                    ) : (
                                        <BookOpen size={40} />
                                    )}
                                </div>

                                <div className="continue-course-info">

                                    <span className="student-course-label">
                                        YOUR CURRENT COURSE
                                    </span>

                                    <h3>
                                        {getCourse(continueLearning).title ||
                                            "Continue your course"}
                                    </h3>

                                    <div className="student-progress-info">
                                        <span>Course Progress</span>
                                        <b>{getProgress(continueLearning)}%</b>
                                    </div>

                                    <div className="student-progress-bar">
                                        <div
                                            style={{
                                                width: `${getProgress(continueLearning)}%`
                                            }}
                                        />
                                    </div>

                                    <Link
                                        to={getCourseLink(continueLearning)}
                                        className="student-continue-btn"
                                    >
                                        Continue Learning
                                        <ArrowRight size={17} />
                                    </Link>

                                </div>

                            </div>

                        ) : (
                            <div className="student-empty">
                                <BookOpen size={40} />
                                <h3>No courses to continue</h3>
                                <p>Enroll in a course to start your learning journey.</p>

                                <Link to="/catalog">
                                    Explore Courses
                                </Link>
                            </div>
                        )}

                    </section>

                    {/* Recent Activity */}
                    <section className="dashboard-panel">

                        <div className="panel-heading">
                            <div>
                                <h3>Recent Learning Activity</h3>
                                <p>Your recently accessed courses.</p>
                            </div>
                        </div>

                        {loading ? (
                            <p className="student-empty">
                                Loading activity...
                            </p>
                        ) : recentActivity.length > 0 ? (

                            <div className="student-activity-list">

                                {recentActivity.map((item, index) => {
                                    const course = getCourse(item);

                                    return (
                                        <div
                                            className="student-activity-item"
                                            key={item.enrollmentId || course._id || index}
                                        >

                                            <div className="activity-course-icon">
                                                <BookOpen size={19} />
                                            </div>

                                            <div className="activity-course-info">
                                                <h4>
                                                    {course.title || "Course"}
                                                </h4>

                                                <p>
                                                    {item.status || "Active"} ·
                                                    {" "}{getProgress(item)}% completed
                                                </p>
                                            </div>

                                            <div className="activity-course-progress">
                                                <div className="student-progress-bar">
                                                    <div
                                                        style={{
                                                            width: `${getProgress(item)}%`
                                                        }}
                                                    />
                                                </div>
                                            </div>

                                            <Link to={getCourseLink(item)}>
                                                <ArrowRight size={18} />
                                            </Link>

                                        </div>
                                    );
                                })}

                            </div>

                        ) : (
                            <div className="student-empty">
                                <Clock size={35} />
                                <p>Your learning activity will appear here.</p>
                            </div>
                        )}

                    </section>

                    {/* Explore More */}
                    <section className="student-catalog-banner">

                        <div>
                            <h3>Ready to learn something new?</h3>
                            <p>
                                Discover more courses and expand your skills.
                            </p>
                        </div>

                        <Link to="/catalog">
                            Browse Courses <ArrowRight size={17} />
                        </Link>

                    </section>

                </div>

            </main>

        </div>
    );
};

export default StudentDashboard;