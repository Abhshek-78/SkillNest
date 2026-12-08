import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
    BookOpen, Clock, Star, Heart, CheckCircle,
    ChevronDown, PlayCircle, Users, ArrowLeft
} from "lucide-react";

import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import api from "../../services/api";

import "./CourseDetails.css";

const TABS = ["Curriculum", "Prerequisites", "Instructor"];

const CourseDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [course, setCourse] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [activeTab, setActiveTab] = useState(0);
    const [openModule, setOpenModule] = useState(0);

    const [isWishlisted, setIsWishlisted] = useState(false);
    const [enrolling, setEnrolling] = useState(false);
    const [enrolled, setEnrolled] = useState(false);
    const [enrollmentMessage, setEnrollmentMessage] = useState("");

    // Fetch course details
    useEffect(() => {
        const fetchCourse = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(`/courses/${id}`);

                const courseData =
                    response.data.course ||
                    response.data.data ||
                    response.data;

                setCourse(courseData);

                // Check wishlist
                const wishlist = JSON.parse(
                    localStorage.getItem("skillnestWishlist") || "[]"
                );

                setIsWishlisted(
                    wishlist.some(item =>
                        String(item) === String(id)
                    )
                );

            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Unable to load course details."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchCourse();
    }, [id]);

    // Wishlist functionality
    const toggleWishlist = () => {
        const wishlist = JSON.parse(
            localStorage.getItem("skillnestWishlist") || "[]"
        );

        let updatedWishlist;

        if (isWishlisted) {
            updatedWishlist = wishlist.filter(
                item => String(item) !== String(id)
            );
        } else {
            updatedWishlist = [...wishlist, id];
        }

        localStorage.setItem(
            "skillnestWishlist",
            JSON.stringify(updatedWishlist)
        );

        setIsWishlisted(!isWishlisted);
    };

    // Enroll student
    const handleEnroll = async () => {
        try {
            setEnrolling(true);
            setEnrollmentMessage("");

            await api.post(`/enrollments/${id}`);

            setEnrolled(true);
            setEnrollmentMessage("Successfully enrolled in this course!");

        } catch (err) {
            const message =
                err.response?.data?.message ||
                "Unable to enroll in this course.";

            setEnrollmentMessage(message);
        } finally {
            setEnrolling(false);
        }
    };

    const getInstructorName = () => {
        if (!course?.instructor) return "SkillNest Instructor";

        if (typeof course.instructor === "string") {
            return course.instructor;
        }

        return course.instructor.name || "SkillNest Instructor";
    };

    const getModules = () => {
        return course?.curriculum ||
            course?.modules ||
            [];
    };

    const getRequirements = () => {
        return course?.requirements ||
            course?.prerequisites ||
            [];
    };

    const getLearningOutcomes = () => {
        return course?.learningOutcomes ||
            course?.whatYouWillLearn ||
            course?.skills ||
            [];
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="course-details-loading">
                    <div className="course-spinner"></div>
                    <p>Loading course details...</p>
                </div>
                <Footer />
            </>
        );
    }

    if (error || !course) {
        return (
            <>
                <Navbar />
                <div className="course-details-error">
                    <BookOpen size={45} />
                    <h2>Course not found</h2>
                    <p>{error || "This course may have been removed."}</p>
                    <Link to="/catalog" className="back-catalog-btn">
                        <ArrowLeft size={16} /> Back to Catalog
                    </Link>
                </div>
                <Footer />
            </>
        );
    }

    const modules = getModules();
    const requirements = getRequirements();
    const learningOutcomes = getLearningOutcomes();

    return (
        <div className="course-details-page">

            <Navbar />

            {/* Hero Section */}
            <section className="course-details-hero">
                <div className="course-details-container">

                    <div className="course-breadcrumb">
                        <Link to="/">Home</Link>
                        <span>/</span>
                        <Link to="/catalog">Catalog</Link>
                        <span>/</span>
                        <span>{course.category || "Course"}</span>
                    </div>

                    <div className="course-hero-badges">
                        {course.format && (
                            <span className="course-format-badge">
                                {course.format}
                            </span>
                        )}

                        {course.level && (
                            <span className="course-level-badge">
                                {course.level}
                            </span>
                        )}
                    </div>

                    <h1>{course.title}</h1>

                    <p className="course-hero-description">
                        {course.description}
                    </p>

                    <div className="course-hero-rating">
                        <Star size={17} fill="#F5B942" color="#F5B942" />
                        <strong>{course.rating || "New"}</strong>
                        <span>
                            ({course.totalRatings || 0} ratings)
                        </span>
                    </div>

                    <div className="course-hero-instructor">
                        <div className="instructor-avatar">
                            {getInstructorName().charAt(0).toUpperCase()}
                        </div>

                        <span>
                            Created by <strong>{getInstructorName()}</strong>
                        </span>
                    </div>

                    <div className="course-hero-meta">
                        <span>
                            <Clock size={16} />
                            {course.duration || "Duration not specified"}
                        </span>

                        <span>
                            <BookOpen size={16} />
                            {modules.length} Modules
                        </span>

                        <span>
                            <Users size={16} />
                            {course.enrollmentCount || 0} Students
                        </span>
                    </div>

                </div>
            </section>

            {/* Main Content */}
            <main className="course-details-container course-details-layout">

                <div className="course-details-main">

                    {/* Learning Outcomes */}
                    <section className="details-content-card">
                        <h2>What You Will Learn</h2>

                        {learningOutcomes.length > 0 ? (
                            <div className="learning-outcomes-grid">
                                {learningOutcomes.map((item, index) => (
                                    <div key={index} className="learning-item">
                                        <CheckCircle size={18} />
                                        <span>
                                            {typeof item === "string"
                                                ? item
                                                : item.title || item.name}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="details-muted">
                                Learning outcomes will be available soon.
                            </p>
                        )}
                    </section>

                    {/* Tabs */}
                    <section className="details-content-card">

                        <div className="course-details-tabs">
                            {TABS.map((tab, index) => (
                                <button
                                    key={tab}
                                    className={
                                        activeTab === index ? "active" : ""
                                    }
                                    onClick={() => setActiveTab(index)}
                                >
                                    {tab}
                                </button>
                            ))}
                        </div>

                        {/* Curriculum */}
                        {activeTab === 0 && (
                            <div className="curriculum-section">

                                <div className="curriculum-heading">
                                    <h3>Course Curriculum</h3>
                                    <span>
                                        {modules.length} Modules
                                    </span>
                                </div>

                                {modules.length > 0 ? (
                                    modules.map((module, index) => {
                                        const title =
                                            typeof module === "string"
                                                ? module
                                                : module.title || `Module ${index + 1}`;

                                        const lessons = Array.isArray(module.lessons)
                                            ? module.lessons
                                            : [];

                                        return (
                                            <div
                                                key={index}
                                                className="curriculum-module"
                                            >
                                                <button
                                                    className="module-header"
                                                    onClick={() =>
                                                        setOpenModule(
                                                            openModule === index
                                                                ? -1
                                                                : index
                                                        )
                                                    }
                                                >
                                                    <span>
                                                        <BookOpen size={17} />
                                                        {title}
                                                    </span>

                                                    <ChevronDown
                                                        size={18}
                                                        className={
                                                            openModule === index
                                                                ? "module-chevron open"
                                                                : "module-chevron"
                                                        }
                                                    />
                                                </button>

                                                {openModule === index && (
                                                    <div className="module-lessons">
                                                        {lessons.length > 0 ? (
                                                            lessons.map(
                                                                (lesson, lessonIndex) => (
                                                                    <div
                                                                        key={lessonIndex}
                                                                        className="lesson-item"
                                                                    >
                                                                        <span>
                                                                            <PlayCircle size={16} />

                                                                            {typeof lesson === "string"
                                                                                ? lesson
                                                                                : lesson.title || lesson.name}
                                                                        </span>

                                                                        <small>
                                                                            {lesson.duration || ""}
                                                                        </small>
                                                                    </div>
                                                                )
                                                            )
                                                        ) : (
                                                            <p className="details-muted">
                                                                Lessons will be added soon.
                                                            </p>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })
                                ) : (
                                    <p className="details-muted">
                                        Curriculum will be available soon.
                                    </p>
                                )}

                            </div>
                        )}

                        {/* Prerequisites */}
                        {activeTab === 1 && (
                            <div className="prerequisites-section">
                                <h3>Requirements & Prerequisites</h3>

                                {requirements.length > 0 ? (
                                    requirements.map((item, index) => (
                                        <div key={index} className="learning-item">
                                            <CheckCircle size={18} />
                                            <span>
                                                {typeof item === "string"
                                                    ? item
                                                    : item.title || item.name}
                                            </span>
                                        </div>
                                    ))
                                ) : (
                                    <p className="details-muted">
                                        No specific prerequisites have been added.
                                    </p>
                                )}
                            </div>
                        )}

                        {/* Instructor */}
                        {activeTab === 2 && (
                            <div className="instructor-section">
                                <div className="instructor-avatar large">
                                    {getInstructorName().charAt(0).toUpperCase()}
                                </div>

                                <div>
                                    <h3>{getInstructorName()}</h3>

                                    <p className="details-muted">
                                        {typeof course.instructor === "object"
                                            ? course.instructor.bio ||
                                              course.instructor.expertise ||
                                              "Course instructor"
                                            : "Course instructor"}
                                    </p>
                                </div>
                            </div>
                        )}

                    </section>

                </div>

                {/* Sidebar */}
                <aside className="course-details-sidebar">

                    <div className="course-purchase-card">

                        <div className="course-preview-image">
                            {course.thumbnail ? (
                                <img
                                    src={course.thumbnail}
                                    alt={course.title}
                                />
                            ) : (
                                <BookOpen size={55} />
                            )}
                        </div>

                        <div className="course-purchase-content">

                            <div className="course-price">
                                {Number(course.price) === 0 ? (
                                    <strong>Free</strong>
                                ) : (
                                    <>
                                        <strong>₹{course.price}</strong>

                                        {course.originalPrice > course.price && (
                                            <del>₹{course.originalPrice}</del>
                                        )}
                                    </>
                                )}
                            </div>

                            {enrolled ? (
                                <button
                                    className="enroll-btn enrolled-btn"
                                    onClick={() => navigate("/dashboard")}
                                >
                                    <CheckCircle size={18} />
                                    Go to Dashboard
                                </button>
                            ) : (
                                <button
                                    className="enroll-btn"
                                    onClick={handleEnroll}
                                    disabled={enrolling}
                                >
                                    {enrolling
                                        ? "Enrolling..."
                                        : "Enroll Now"}
                                </button>
                            )}

                            {enrollmentMessage && (
                                <p className="enrollment-message">
                                    {enrollmentMessage}
                                </p>
                            )}

                            <button
                                className="wishlist-btn"
                                onClick={toggleWishlist}
                            >
                                <Heart
                                    size={18}
                                    fill={isWishlisted ? "#E05252" : "none"}
                                    color={isWishlisted ? "#E05252" : "currentColor"}
                                />

                                {isWishlisted
                                    ? "Saved to Wishlist"
                                    : "Add to Wishlist"}
                            </button>

                            <h4>This Course Includes</h4>

                            <ul className="course-includes">
                                <li>
                                    <BookOpen size={16} />
                                    Course learning materials
                                </li>

                                <li>
                                    <Clock size={16} />
                                    {course.duration || "Course access"}
                                </li>

                                <li>
                                    <PlayCircle size={16} />
                                    {modules.length} Course modules
                                </li>

                                <li>
                                    <CheckCircle size={16} />
                                    Track your learning progress
                                </li>
                            </ul>

                        </div>
                    </div>

                </aside>

            </main>

            <Footer />

        </div>
    );
};

export default CourseDetails;
