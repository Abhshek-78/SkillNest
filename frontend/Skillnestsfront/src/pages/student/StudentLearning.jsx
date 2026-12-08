import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
    ArrowLeft,
    ArrowRight,
    BookOpen,
    CheckCircle,
    ChevronDown,
    ChevronRight,
    Clock,
    Lock,
    PlayCircle,
    RefreshCw,
    Video
} from "lucide-react";

import api from "../../services/api";

import "./StudentLearning.css";

const StudentLearning = () => {
    const { enrollmentId } = useParams();

    const [enrollment, setEnrollment] = useState(null);
    const [activeLessonIndex, setActiveLessonIndex] = useState(0);

    const [openModules, setOpenModules] = useState([0]);

    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // Fetch enrollment and course details
    const fetchEnrollment = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get(
                `/enrollments/${enrollmentId}`
            );

            const data =
                response.data.enrollment ||
                response.data.data;

            setEnrollment(data);

            const completed = Number(data.completedLessons || 0);

            setActiveLessonIndex(completed);

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your learning content."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEnrollment();
    }, [enrollmentId]);

    const course = enrollment?.course;

    const modules = course?.curriculum || [];

    // Convert modules into a single lesson list
    const lessons = useMemo(() => {
        return modules.flatMap((module, moduleIndex) => {
            const moduleLessons = module.lessons || [];

            return moduleLessons.map((lesson, lessonIndex) => ({
                ...(
                    typeof lesson === "string"
                        ? { title: lesson }
                        : lesson
                ),
                lessonIndex,
                moduleIndex,
                moduleTitle: module.title || `Module ${moduleIndex + 1}`
            }));
        });
    }, [modules]);

    const completedLessons = Number(
        enrollment?.completedLessons || 0
    );

    const totalLessons = lessons.length;

    const progress = totalLessons > 0
        ? Math.round((completedLessons / totalLessons) * 100)
        : 0;

    const activeLesson = lessons[activeLessonIndex];

    // Toggle module
    const toggleModule = (index) => {
        setOpenModules(previous =>
            previous.includes(index)
                ? previous.filter(item => item !== index)
                : [...previous, index]
        );
    };

    // Select lesson
    const selectLesson = (index) => {
        if (index > completedLessons) return;

        setActiveLessonIndex(index);
        setSuccessMessage("");

        const moduleIndex = lessons[index].moduleIndex;

        setOpenModules(previous =>
            previous.includes(moduleIndex)
                ? previous
                : [...previous, moduleIndex]
        );
    };

    // Update progress through backend
    const markLessonComplete = async () => {
        if (!enrollment || !activeLesson) return;

        if (activeLessonIndex < completedLessons) {
            return;
        }

        try {
            setUpdating(true);
            setError("");
            setSuccessMessage("");

            const nextCompletedCount = Math.min(
                completedLessons + 1,
                totalLessons
            );

            const response = await api.patch(
                `/enrollments/${enrollmentId}/progress`,
                {
                    completedLessons: nextCompletedCount
                }
            );

            const updatedEnrollment =
                response.data.enrollment;

            setEnrollment(updatedEnrollment);

            setSuccessMessage(
                "Lesson completed! Your progress has been saved."
            );

            if (activeLessonIndex < totalLessons - 1) {
                const nextIndex = activeLessonIndex + 1;

                setActiveLessonIndex(nextIndex);

                const nextModule = lessons[nextIndex].moduleIndex;

                setOpenModules(previous =>
                    previous.includes(nextModule)
                        ? previous
                        : [...previous, nextModule]
                );
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update lesson progress."
            );
        } finally {
            setUpdating(false);
        }
    };

    // Video URL helper
    const getVideoEmbedUrl = (url) => {
        if (!url) return "";

        try {
            const parsed = new URL(url);

            if (
                parsed.hostname.includes("youtube.com") &&
                parsed.pathname === "/watch"
            ) {
                const videoId = parsed.searchParams.get("v");

                return videoId
                    ? `https://www.youtube.com/embed/${videoId}`
                    : "";
            }

            if (parsed.hostname === "youtu.be") {
                return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`;
            }

            return url;

        } catch {
            return "";
        }
    };

    if (loading) {
        return (
            <div className="learning-loading">
                <div className="learning-spinner"></div>
                <p>Preparing your classroom...</p>
            </div>
        );
    }

    if (error && !enrollment) {
        return (
            <div className="learning-error">
                <BookOpen size={45} />
                <h2>Unable to open course</h2>
                <p>{error}</p>

                <Link to="/dashboard">
                    Back to Dashboard
                </Link>
            </div>
        );
    }

    if (!enrollment || !course) {
        return (
            <div className="learning-error">
                <h2>Course not found</h2>
                <Link to="/dashboard">
                    Back to Dashboard
                </Link>
            </div>
        );
    }

    if (totalLessons === 0) {
        return (
            <div className="learning-error">
                <BookOpen size={45} />
                <h2>Course content coming soon</h2>
                <p>The instructor hasn't added lessons yet.</p>
                <Link to="/dashboard">
                    Back to Dashboard
                </Link>
            </div>
        );
    }

    const videoUrl = getVideoEmbedUrl(
        activeLesson?.videoUrl ||
        activeLesson?.video ||
        activeLesson?.videoURL
    );

    const isLessonCompleted =
        activeLessonIndex < completedLessons;

    return (
        <div className="student-learning-page">

            {/* Header */}
            <header className="learning-header">

                <Link
                    to="/dashboard"
                    className="learning-back-btn"
                >
                    <ArrowLeft size={19} />
                    <span>My Learning</span>
                </Link>

                <div className="learning-header-course">
                    {course.title}
                </div>

                <div className="learning-header-progress">
                    <span>{progress}% completed</span>

                    <div className="learning-header-bar">
                        <div style={{ width: `${progress}%` }} />
                    </div>
                </div>

            </header>

            <div className="learning-layout">

                {/* Main Learning Area */}
                <main className="learning-main">

                    {/* Video Player */}
                    <section className="learning-player">

                        {videoUrl ? (
                            videoUrl.includes("/embed/") ? (
                                <iframe
                                    src={videoUrl}
                                    title={activeLesson.title || "Course lesson"}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                />
                            ) : (
                                <video
                                    src={videoUrl}
                                    controls
                                    controlsList="nodownload"
                                    className="learning-video"
                                />
                            )
                        ) : (
                            <div className="learning-video-placeholder">
                                <div className="learning-play-icon">
                                    <PlayCircle size={55} />
                                </div>

                                <h3>{activeLesson.title || "Course Lesson"}</h3>

                                <p>
                                    {activeLesson.content
                                        ? "Read the lesson content below."
                                        : "No video has been added for this lesson yet."}
                                </p>
                            </div>
                        )}

                    </section>

                    {/* Lesson Information */}
                    <section className="learning-lesson-content">

                        <div className="learning-lesson-top">

                            <div>
                                <span className="learning-module-label">
                                    {activeLesson.moduleTitle}
                                </span>

                                <h1>
                                    {activeLesson.title ||
                                        `Lesson ${activeLessonIndex + 1}`}
                                </h1>

                                <div className="learning-lesson-meta">
                                    <span>
                                        <PlayCircle size={15} />
                                        Lesson {activeLessonIndex + 1}
                                        {" "}of {totalLessons}
                                    </span>

                                    {activeLesson.duration && (
                                        <span>
                                            <Clock size={15} />
                                            {activeLesson.duration}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {isLessonCompleted && (
                                <span className="lesson-completed-badge">
                                    <CheckCircle size={16} />
                                    Completed
                                </span>
                            )}

                        </div>

                        {activeLesson.description && (
                            <div className="learning-description">
                                <h3>About this lesson</h3>
                                <p>{activeLesson.description}</p>
                            </div>
                        )}

                        {activeLesson.content && (
                            <div className="learning-description">
                                <h3>Lesson Content</h3>

                                <div className="lesson-text-content">
                                    {activeLesson.content}
                                </div>
                            </div>
                        )}

                        {error && (
                            <div className="learning-alert error">
                                {error}
                            </div>
                        )}

                        {successMessage && (
                            <div className="learning-alert success">
                                {successMessage}
                            </div>
                        )}

                        {/* Lesson Navigation */}
                        <div className="learning-navigation">

                            <button
                                className="previous-lesson-btn"
                                disabled={activeLessonIndex === 0}
                                onClick={() =>
                                    selectLesson(activeLessonIndex - 1)
                                }
                            >
                                <ArrowLeft size={17} />
                                Previous Lesson
                            </button>

                            {isLessonCompleted ? (
                                <button
                                    className="complete-lesson-btn completed"
                                    disabled={activeLessonIndex === totalLessons - 1}
                                    onClick={() =>
                                        selectLesson(activeLessonIndex + 1)
                                    }
                                >
                                    Next Lesson
                                    <ArrowRight size={17} />
                                </button>
                            ) : (
                                <button
                                    className="complete-lesson-btn"
                                    onClick={markLessonComplete}
                                    disabled={updating}
                                >
                                    {updating ? (
                                        <>
                                            <RefreshCw size={17} />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle size={17} />
                                            Mark as Complete
                                        </>
                                    )}
                                </button>
                            )}

                        </div>

                    </section>

                </main>

                {/* Curriculum Sidebar */}
                <aside className="learning-sidebar">

                    <div className="learning-sidebar-heading">
                        <div>
                            <h2>Course Content</h2>
                            <p>
                                {completedLessons} of {totalLessons} lessons completed
                            </p>
                        </div>

                        <BookOpen size={22} />
                    </div>

                    <div className="learning-sidebar-progress">
                        <div>
                            <span>Your Progress</span>
                            <b>{progress}%</b>
                        </div>

                        <div className="learning-progress-track">
                            <div style={{ width: `${progress}%` }} />
                        </div>
                    </div>

                    <div className="learning-curriculum">

                        {modules.map((module, moduleIndex) => {

                            const moduleLessons = lessons.filter(
                                lesson => lesson.moduleIndex === moduleIndex
                            );

                            const moduleCompleted = moduleLessons.filter(
                                lesson => {
                                    const index = lessons.indexOf(lesson);
                                    return index < completedLessons;
                                }
                            ).length;

                            const isOpen = openModules.includes(moduleIndex);

                            return (
                                <div
                                    className="learning-module"
                                    key={moduleIndex}
                                >

                                    <button
                                        className="learning-module-header"
                                        onClick={() => toggleModule(moduleIndex)}
                                    >
                                        <div>
                                            <span className="learning-module-title">
                                                {module.title ||
                                                    `Module ${moduleIndex + 1}`}
                                            </span>

                                            <small>
                                                {moduleCompleted}/
                                                {moduleLessons.length} lessons
                                            </small>
                                        </div>

                                        <ChevronDown
                                            size={18}
                                            className={isOpen ? "rotated" : ""}
                                        />
                                    </button>

                                    {isOpen && (
                                        <div className="learning-module-lessons">

                                            {moduleLessons.map(lesson => {

                                                const lessonIndex =
                                                    lessons.indexOf(lesson);

                                                const completed =
                                                    lessonIndex < completedLessons;

                                                const locked =
                                                    lessonIndex > completedLessons;

                                                const active =
                                                    lessonIndex === activeLessonIndex;

                                                return (
                                                    <button
                                                        key={lessonIndex}
                                                        className={`learning-lesson-link
                                                            ${active ? "active" : ""}
                                                            ${completed ? "completed" : ""}
                                                            ${locked ? "locked" : ""}
                                                        `}
                                                        disabled={locked}
                                                        onClick={() =>
                                                            selectLesson(lessonIndex)
                                                        }
                                                    >

                                                        {completed ? (
                                                            <CheckCircle size={17} />
                                                        ) : locked ? (
                                                            <Lock size={16} />
                                                        ) : (
                                                            <PlayCircle size={17} />
                                                        )}

                                                        <span>
                                                            {lesson.title ||
                                                                `Lesson ${lessonIndex + 1}`}
                                                        </span>

                                                        {active && (
                                                            <ChevronRight size={16} />
                                                        )}

                                                    </button>
                                                );
                                            })}

                                        </div>
                                    )}

                                </div>
                            );
                        })}

                    </div>

                    <Link
                        to="/dashboard"
                        className="learning-dashboard-link"
                    >
                        <ArrowLeft size={16} />
                        Back to Dashboard
                    </Link>

                </aside>

            </div>

        </div>
    );
};

export default StudentLearning;