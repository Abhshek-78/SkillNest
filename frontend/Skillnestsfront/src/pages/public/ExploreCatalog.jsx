import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    Search,
    Clock3,
    Star,
    Heart,
    ChevronLeft,
    ChevronRight,
    SlidersHorizontal,
    BookOpen
} from "lucide-react";

import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import api from "../../services/api";

import "./ExploreCatalog.css";

const FORMATS = [
    "LIVE WORKSHOP",
    "SHORT COURSE",
    "BOOTCAMP"
];

const TOPICS = [
    "Web Development",
    "AI & Machine Learning",
    "UI/UX Design",
    "Cybersecurity",
    "Data Analytics",
    "Cloud & DevOps"
];

const PAGE_SIZE = 9;

const getInstructorName = (instructor) => {
    if (typeof instructor === "string") return instructor;
    return instructor?.name || "SkillNest Instructor";
};

const getDurationHours = (duration) => {
    if (typeof duration === "number") return duration;

    const value = String(duration || "").toLowerCase();

    const hours = value.match(/(\d+(?:\.\d+)?)\s*h/);
    const minutes = value.match(/(\d+)\s*m/);

    if (hours || minutes) {
        return Number(hours?.[1] || 0) +
            Number(minutes?.[1] || 0) / 60;
    }

    return 0;
};

const formatDuration = (duration) => {
    if (!duration) return "Self-paced";

    if (typeof duration === "number") {
        return `${duration} Hours`;
    }

    return duration;
};

const normalizeFormat = (format) => {
    const value = String(format || "").toLowerCase();

    if (value.includes("live")) return "LIVE WORKSHOP";
    if (value.includes("bootcamp")) return "BOOTCAMP";

    return "SHORT COURSE";
};

export default function ExploreCatalog() {

    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [selectedFormats, setSelectedFormats] = useState([
        "LIVE WORKSHOP",
        "SHORT COURSE"
    ]);

    const [selectedTopics, setSelectedTopics] = useState([]);
    const [duration, setDuration] = useState("any");

    const [freeOnly, setFreeOnly] = useState(false);
    const [paidOnly, setPaidOnly] = useState(false);

    const [sortBy, setSortBy] = useState("popular");
    const [page, setPage] = useState(1);

    const [wishlist, setWishlist] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("skillnestWishlist")) || [];
        } catch {
            return [];
        }
    });

    // FETCH COURSES FROM BACKEND

    useEffect(() => {

        const fetchCourses = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get("/courses");

                const data =
                    response.data.courses ||
                    response.data.data ||
                    response.data;

                setCourses(Array.isArray(data) ? data : []);

            } catch (err) {
                console.error("Course catalog error:", err);

                setError(
                    err.response?.data?.message ||
                    "Unable to load courses. Please try again."
                );

            } finally {
                setLoading(false);
            }
        };

        fetchCourses();

    }, []);

    // FILTER HELPERS

    const toggleSelection = (array, value, setter) => {
        setter(
            array.includes(value)
                ? array.filter((item) => item !== value)
                : [...array, value]
        );

        setPage(1);
    };

    // FILTER AND SORT COURSES

    const filteredCourses = useMemo(() => {

        let result = courses.filter((course) => {

            const title = course.title || "";
            const description = course.description || "";
            const instructor = getInstructorName(course.instructor);
            const category = course.category || "";
            const format = normalizeFormat(course.format);

            const searchText =
                `${title} ${description} ${instructor} ${category}`.toLowerCase();

            const matchesSearch =
                searchText.includes(search.toLowerCase());

            const matchesFormat =
                selectedFormats.length === 0 ||
                selectedFormats.includes(format);

            const matchesTopic =
                selectedTopics.length === 0 ||
                selectedTopics.includes(category);

            const hours = getDurationHours(course.duration);

            let matchesDuration = true;

            if (duration === "u2") {
                matchesDuration = hours > 0 && hours < 2;
            }

            if (duration === "2to5") {
                matchesDuration = hours >= 2 && hours <= 5;
            }

            if (duration === "wk") {
                matchesDuration = hours >= 6;
            }

            const price = Number(course.price || 0);

            let matchesPrice = true;

            if (freeOnly && !paidOnly) {
                matchesPrice = price === 0;
            }

            if (paidOnly && !freeOnly) {
                matchesPrice = price > 0;
            }

            return (
                matchesSearch &&
                matchesFormat &&
                matchesTopic &&
                matchesDuration &&
                matchesPrice
            );
        });

        // SORTING

        if (sortBy === "popular") {
            result.sort(
                (a, b) => (b.rating || 0) - (a.rating || 0)
            );
        }

        if (sortBy === "price-low") {
            result.sort(
                (a, b) => (a.price || 0) - (b.price || 0)
            );
        }

        if (sortBy === "price-high") {
            result.sort(
                (a, b) => (b.price || 0) - (a.price || 0)
            );
        }

        if (sortBy === "newest") {
            result.sort(
                (a, b) =>
                    new Date(b.createdAt || 0) -
                    new Date(a.createdAt || 0)
            );
        }

        return result;

    }, [
        courses,
        search,
        selectedFormats,
        selectedTopics,
        duration,
        freeOnly,
        paidOnly,
        sortBy
    ]);

    // PAGINATION

    const totalPages = Math.ceil(filteredCourses.length / PAGE_SIZE);

    const currentCourses = filteredCourses.slice(
        (page - 1) * PAGE_SIZE,
        page * PAGE_SIZE
    );

    // RESET FILTERS

    const clearFilters = () => {
        setSearch("");
        setSelectedFormats([]);
        setSelectedTopics([]);
        setDuration("any");
        setFreeOnly(false);
        setPaidOnly(false);
        setPage(1);
    };

    // WISHLIST

    const toggleWishlist = (courseId) => {

        const updatedWishlist = wishlist.includes(courseId)
            ? wishlist.filter((id) => id !== courseId)
            : [...wishlist, courseId];

        setWishlist(updatedWishlist);

        localStorage.setItem(
            "skillnestWishlist",
            JSON.stringify(updatedWishlist)
        );
    };

    return (

        <div className="catalog-page">

            <Navbar />

            {/* PAGE HEADER */}

            <section className="catalog-header">

                <div className="catalog-header-container">

                    <div className="catalog-breadcrumb">
                        <Link to="/">Home</Link>
                        <span>/</span>
                        <span>Explore Catalog</span>
                    </div>

                    <span className="catalog-label">
                        LEARN SOMETHING NEW
                    </span>

                    <h1>Explore Courses & Workshops</h1>

                    <p>
                        Discover practical courses, develop new skills
                        and build projects that move your career forward.
                    </p>

                    <div className="catalog-search">

                        <Search size={20} />

                        <input
                            type="text"
                            placeholder="Search by topic, course or instructor..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                        />

                    </div>

                </div>

            </section>

            {/* CATALOG CONTENT */}

            <div className="catalog-layout">

                {/* FILTER SIDEBAR */}

                <aside className="catalog-sidebar">

                    <div className="filter-header">
                        <h3>
                            <SlidersHorizontal size={18} />
                            Filters
                        </h3>

                        <button onClick={clearFilters}>
                            Clear All
                        </button>
                    </div>

                    {/* FORMAT */}

                    <div className="filter-group">

                        <h4>FORMAT</h4>

                        {FORMATS.map((format) => (

                            <label key={format} className="filter-option">

                                <input
                                    type="checkbox"
                                    checked={selectedFormats.includes(format)}
                                    onChange={() =>
                                        toggleSelection(
                                            selectedFormats,
                                            format,
                                            setSelectedFormats
                                        )
                                    }
                                />

                                <span>
                                    {format}
                                </span>

                            </label>

                        ))}

                    </div>

                    {/* TOPICS */}

                    <div className="filter-group">

                        <h4>TOPIC AREA</h4>

                        {TOPICS.map((topic) => (

                            <label key={topic} className="filter-option">

                                <input
                                    type="checkbox"
                                    checked={selectedTopics.includes(topic)}
                                    onChange={() =>
                                        toggleSelection(
                                            selectedTopics,
                                            topic,
                                            setSelectedTopics
                                        )
                                    }
                                />

                                <span>{topic}</span>

                            </label>

                        ))}

                    </div>

                    {/* DURATION */}

                    <div className="filter-group">

                        <h4>DURATION</h4>

                        {[
                            ["any", "Any Duration"],
                            ["u2", "Under 2 Hours"],
                            ["2to5", "2 to 5 Hours"],
                            ["wk", "Full Weekend (6+ hrs)"]
                        ].map(([value, label]) => (

                            <label key={value} className="filter-option">

                                <input
                                    type="radio"
                                    name="duration"
                                    checked={duration === value}
                                    onChange={() => {
                                        setDuration(value);
                                        setPage(1);
                                    }}
                                />

                                <span>{label}</span>

                            </label>

                        ))}

                    </div>

                    {/* PRICE */}

                    <div className="filter-group">

                        <h4>PRICE</h4>

                        <label className="filter-option">

                            <input
                                type="checkbox"
                                checked={freeOnly}
                                onChange={() => {
                                    setFreeOnly(!freeOnly);
                                    setPage(1);
                                }}
                            />

                            <span>Free Courses Only</span>

                        </label>

                        <label className="filter-option">

                            <input
                                type="checkbox"
                                checked={paidOnly}
                                onChange={() => {
                                    setPaidOnly(!paidOnly);
                                    setPage(1);
                                }}
                            />

                            <span>Paid Courses</span>

                        </label>

                        {freeOnly && paidOnly && (
                            <small className="filter-hint">
                                Showing both free and paid courses.
                            </small>
                        )}

                    </div>

                </aside>

                {/* COURSE RESULTS */}

                <main className="catalog-results">

                    <div className="results-toolbar">

                        <div>
                            <h2>All Courses</h2>

                            <p>
                                Showing {filteredCourses.length} courses
                            </p>
                        </div>

                        <select
                            value={sortBy}
                            onChange={(e) => {
                                setSortBy(e.target.value);
                                setPage(1);
                            }}
                            aria-label="Sort courses"
                        >
                            <option value="popular">Most Popular</option>
                            <option value="newest">Newest First</option>
                            <option value="price-low">Price: Low to High</option>
                            <option value="price-high">Price: High to Low</option>
                        </select>

                    </div>

                    {/* LOADING */}

                    {loading && (
                        <div className="catalog-message">
                            <div className="catalog-spinner" />
                            <p>Loading courses...</p>
                        </div>
                    )}

                    {/* ERROR */}

                    {!loading && error && (
                        <div className="catalog-message">
                            <p>{error}</p>

                            <button onClick={() => window.location.reload()}>
                                Try Again
                            </button>
                        </div>
                    )}

                    {/* EMPTY STATE */}

                    {!loading && !error && filteredCourses.length === 0 && (

                        <div className="catalog-message">

                            <BookOpen size={40} />

                            <h3>No courses found</h3>

                            <p>
                                Try changing your search or removing some filters.
                            </p>

                            <button onClick={clearFilters}>
                                Clear Filters
                            </button>

                        </div>

                    )}

                    {/* COURSE GRID */}

                    {!loading && !error && currentCourses.length > 0 && (

                        <div className="catalog-grid">

                            {currentCourses.map((course) => {

                                const saved = wishlist.includes(course._id);

                                return (

                                    <article
                                        className="catalog-course-card"
                                        key={course._id}
                                    >

                                        <div className="catalog-course-image">

                                            {course.thumbnail ? (

                                                <img
                                                    src={course.thumbnail}
                                                    alt={course.title}
                                                />

                                            ) : (

                                                <div className="catalog-image-placeholder">
                                                    <BookOpen size={45} />
                                                </div>

                                            )}

                                            <span
                                                className={`format-badge ${
                                                    normalizeFormat(course.format) === "LIVE WORKSHOP"
                                                        ? "live-badge"
                                                        : "short-badge"
                                                }`}
                                            >
                                                {normalizeFormat(course.format)}
                                            </span>

                                            <button
                                                className={`wishlist-button ${
                                                    saved ? "saved" : ""
                                                }`}
                                                onClick={() =>
                                                    toggleWishlist(course._id)
                                                }
                                                aria-label={
                                                    saved
                                                        ? "Remove from wishlist"
                                                        : "Add to wishlist"
                                                }
                                            >
                                                <Heart
                                                    size={19}
                                                    fill={saved ? "currentColor" : "none"}
                                                />
                                            </button>

                                        </div>

                                        <div className="catalog-course-details">

                                            <span className="catalog-course-category">
                                                {course.category || "General"}
                                            </span>

                                            <h3>{course.title}</h3>

                                            <p className="catalog-instructor">
                                                {getInstructorName(course.instructor)}
                                            </p>

                                            <div className="catalog-course-meta">

                                                <span>
                                                    <Clock3 size={15} />
                                                    {formatDuration(course.duration)}
                                                </span>

                                                <span>
                                                    <Star size={15} />
                                                    {course.rating || "New"}
                                                    {course.totalRatings
                                                        ? ` (${course.totalRatings})`
                                                        : ""}
                                                </span>

                                            </div>

                                            <div className="catalog-course-footer">

                                                <strong>
                                                    {Number(course.price || 0) === 0
                                                        ? "Free"
                                                        : `₹${course.price}`}
                                                </strong>

                                                <Link
                                                    to={`/course/${course._id}`}
                                                >
                                                    View Details 
                                                </Link>

                                            </div>

                                        </div>

                                    </article>

                                );

                            })}

                        </div>

                    )}

                    {/* PAGINATION */}

                    {!loading && !error && totalPages > 1 && (

                        <nav className="catalog-pagination">

                            <button
                                disabled={page === 1}
                                onClick={() => setPage(page - 1)}
                            >
                                <ChevronLeft size={17} />
                                Previous
                            </button>

                            {Array.from(
                                { length: totalPages },
                                (_, index) => index + 1
                            ).map((number) => (

                                <button
                                    key={number}
                                    className={
                                        page === number ? "active-page" : ""
                                    }
                                    onClick={() => setPage(number)}
                                >
                                    {number}
                                </button>

                            ))}

                            <button
                                disabled={page === totalPages}
                                onClick={() => setPage(page + 1)}
                            >
                                Next
                                <ChevronRight size={17} />
                            </button>

                        </nav>

                    )}

                </main>

            </div>

            <Footer />

        </div>

    );
}