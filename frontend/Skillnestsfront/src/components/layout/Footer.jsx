import { useState } from "react";
import { Link } from "react-router-dom";
import {
    GraduationCap,
    ArrowRight,
    Mail,
    CodeXml,
    BriefcaseBusiness,
    Camera
} from "lucide-react";

import "./Footer.css";

export default function Footer() {

    const [email, setEmail] = useState("");

    const handleSubscribe = (e) => {
        e.preventDefault();

        if (!email.trim()) return;

        // Newsletter API integration will be added later.
        alert("Newsletter subscription will be available soon!");

        setEmail("");
    };

    return (

        <footer className="footer">

            <div className="footer-container">

                {/* BRAND */}

                <div className="footer-brand">

                    <Link to="/" className="footer-logo">
                        <GraduationCap size={30} />
                        <span>SkillNest</span>
                    </Link>

                    <p>
                        Small courses. Big possibilities.
                        Build practical skills and move
                        confidently towards your future.
                    </p>

                    <div className="footer-socials">

                        <a href="https://github.com" target="_blank" rel="noreferrer" aria-label="GitHub">
                            <CodeXml size={18} />
                        </a>

                        <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                            <BriefcaseBusiness size={18} />
                        </a>

                        <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                            <Camera size={18} />
                        </a>

                    </div>

                </div>

                {/* PLATFORM LINKS */}

                <div className="footer-column">

                    <h3>Platform</h3>

                    <Link to="/">Home</Link>
                    <Link to="/catalog">Explore Courses</Link>
                    <Link to="/catalog">Popular Courses</Link>
                    <Link to="/register">Get Started</Link>

                </div>

                {/* STUDENT RESOURCES */}

                <div className="footer-column">

                    <h3>Student Resources</h3>

                    <Link to="/student/dashboard">My Dashboard</Link>
                    <Link to="/catalog">Learning Resources</Link>
                    <a href="#features">Why SkillNest?</a>
                    <a href="#reviews">Student Reviews</a>

                </div>

                {/* NEWSLETTER */}

                <div className="footer-newsletter">

                    <h3>Weekly Learning Digest</h3>

                    <p>
                        Get updates about new courses, learning
                        resources and opportunities.
                    </p>

                    <form onSubmit={handleSubscribe}>

                        <div className="newsletter-input">

                            <Mail size={17} />

                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />

                        </div>

                        <button type="submit" aria-label="Subscribe">
                            <ArrowRight size={18} />
                        </button>

                    </form>

                    <span className="newsletter-note">
                        Stay updated with SkillNest.
                    </span>

                </div>

            </div>

            {/* BOTTOM FOOTER */}

            <div className="footer-bottom">

                <p>
                    © {new Date().getFullYear()} SkillNest.
                    All rights reserved.
                </p>

                <div>
                    <Link to="/privacy">Privacy Policy</Link>
                    <Link to="/terms">Terms of Service</Link>
                </div>

            </div>

        </footer>

    );
}