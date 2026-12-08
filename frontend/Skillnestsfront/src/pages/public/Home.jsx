import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Footer from "../../components/layout/Footer";
import heroLibrary from "../../assets/hero-library.png";
import {
  Search,
  Clock3,
  Star,
  ArrowRight,
  Users,
  BookOpen,
  Award,
  Code,
} from "lucide-react";

import Navbar from "../../components/layout/Navbar";
import api from "../../services/api";
import "./Home.css";

const categories = [
  "All Disciplines",
  "Web Development",
  "AI & Machine Learning",
  "UI/UX Design",
  "Cybersecurity",
  "Data Analytics",
  "Product & Career",
];

const benefits = [
  {
    number: "01",
    title: "100% Project-Based",
    description:
      "Finish every course with practical projects that demonstrate your skills and strengthen your portfolio.",
    icon: <Code size={25} />,
  },
  {
    number: "02",
    title: "Learn at Your Pace",
    description:
      "Study whenever it suits you with flexible learning designed around your college and work schedule.",
    icon: <Clock3 size={25} />,
  },
  {
    number: "03",
    title: "Build Your Career",
    description:
      "Develop practical skills, complete courses and earn certificates to showcase your progress.",
    icon: <Award size={25} />,
  },
];

const reviews = [
  {
    text: "I went from watching tutorials to building a real project. SkillNest helped me understand how to apply what I learned.",
    name: "Meera Sharma",
    role: "Computer Science Student",
    initials: "MS",
  },
  {
    text: "The practical learning approach helped me improve my development skills and build a stronger portfolio.",
    name: "Siddharth Rao",
    role: "Full Stack Developer",
    initials: "SR",
  },
  {
    text: "The courses are focused, practical, and easy to follow. I can learn new technologies without spending endless hours.",
    name: "Aisha Khan",
    role: "Aspiring Software Engineer",
    initials: "AK",
  },
];

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("All Disciplines");
  const [search, setSearch] = useState("");
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchFeaturedCourses = async () => {
      try {
        const response = await api.get("/courses/featured");

        const data = response.data.courses || response.data;
        setCourses(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Featured courses error:", err);
        setError("Unable to load featured courses right now.");
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedCourses();
  }, []);

  const filteredCourses = courses.filter((course) => {
    const matchesCategory =
      activeCategory === "All Disciplines" ||
      course.category === activeCategory;

    const matchesSearch = (course.title || "")
      .toLowerCase()
      .includes(search.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="home-page">
      <Navbar />

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-content">
          <div className="hero-left">
            <span className="hero-badge">LEARN. BUILD. GROW.</span>

            <h1>
              Build Job-Ready Tech Skills
              <span> One Course at a Time.</span>
            </h1>

            <p>
              Skip endless theory. Learn practical skills through focused
              courses, hands-on projects and structured learning experiences.
            </p>

            <div className="hero-search">
              <Search size={20} />

              <input
                type="text"
                placeholder="What do you want to learn?"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <a href="#courses" className="search-button">
                Explore <ArrowRight size={17} />
              </a>
            </div>

            <div className="hero-stats">
              <div className="hero-stat-icon">
                <Users size={21} />
              </div>

              <div>
                <strong>Learn. Practice. Grow.</strong>
                <p>Build skills that move you forward.</p>
              </div>
            </div>
          </div>

          <div className="hero-right">
            <div className="hero-visual">
              <img
                className="hero-image"
                src={heroLibrary}
                alt="Student learning with a laptop in a library"
              />

              <div className="visual-bottom-card">
                <div className="visual-check">✓</div>
                <div>
                  <strong>Start Learning Today</strong>
                  <p>Your next skill starts here.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* COURSE SECTION */}
      <section className="courses-section" id="courses">
        <div className="section-heading">
          <div>
            <span className="section-label">
              SMALL COURSES. BIG POSSIBILITIES.
            </span>

            <h2>Explore Featured Courses</h2>

            <p>
              Discover courses designed to help you develop practical,
              career-ready skills.
            </p>
          </div>

          <Link to="/catalog" className="view-all">
            View All Courses <ArrowRight size={17} />
          </Link>
        </div>

        <div className="category-list">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={
                activeCategory === category
                  ? "category-chip active"
                  : "category-chip"
              }
            >
              {category}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="courses-message">Loading featured courses...</div>
        ) : error ? (
          <div className="courses-message">{error}</div>
        ) : filteredCourses.length > 0 ? (
          <div className="course-grid">
            {filteredCourses.map((course) => (
              <article className="course-card" key={course._id}>
                <div className="course-image">
                  <div className="course-image-placeholder">
                    <BookOpen size={42} />
                  </div>

                  <span className="course-badge">FEATURED COURSE</span>
                </div>

                <div className="course-details">
                  <span className="course-category">{course.category}</span>

                  <h3>{course.title}</h3>

                  <p className="course-description">{course.description}</p>

                  <div className="course-meta">
                    <span>
                      <Clock3 size={15} />
                      {course.duration || "Self-paced"}
                    </span>

                    <span>
                      <Star size={15} />
                      {course.rating || "New"}
                    </span>
                  </div>

                  <div className="course-footer">
                    <strong>
                      {course.price === 0 ? "Free" : `₹${course.price}`}
                    </strong>

                    <Link to={`/course/${course._id}`}>
                      View Course <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="courses-message">
            No courses found. Try another category or search.
          </div>
        )}
      </section>

      {/* BENEFITS SECTION */}
      <section className="benefits-section" id="features">
        <div className="benefits-heading">
          <span className="section-label">WHY SKILLNEST?</span>

          <h2>
            Built for Your Schedule. <br />
            Designed for Your Future.
          </h2>
        </div>

        <div className="benefits-grid">
          {benefits.map((benefit) => (
            <div className="benefit-card" key={benefit.number}>
              <span className="benefit-number">{benefit.number}</span>

              <div className="benefit-icon">{benefit.icon}</div>

              <h3>{benefit.title}</h3>

              <p>{benefit.description}</p>
            </div>
          ))}
        </div>
      </section>
    
      {/* CALL TO ACTION */}

      <section className="cta-section">
        <div className="cta-content">
          <div className="cta-text">
            <span>YOUR LEARNING JOURNEY STARTS HERE</span>

            <h2>
              A Few Hours Today.
              <br />A Better Future Tomorrow.
            </h2>

            <p>
              Start learning practical skills, build meaningful projects and
              take the next step towards your career goals.
            </p>
          </div>

          <div className="cta-action">
            <Link to="/catalog" className="cta-button">
              Explore Courses <ArrowRight size={18} />
            </Link>

            <span>No complicated process. Just start learning.</span>
          </div>
        </div>
      </section>
      <Footer />
    </div>
  );
}
