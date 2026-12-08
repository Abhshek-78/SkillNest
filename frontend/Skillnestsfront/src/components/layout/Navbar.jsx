import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X, UserRound } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import BrandLogo from "../common/BrandLogo";
import "./Navbar.css";

export default function Navbar() {
    const [menuOpen, setMenuOpen] = useState(false);
    const { user, isAuthenticated, logout } = useAuth();

    const closeMenu = () => setMenuOpen(false);

    return (
        <header className="navbar">
            <div className="navbar-container">

                <BrandLogo className="navbar-logo" />

                <nav className={`navbar-links ${menuOpen ? "show-menu" : ""}`}>
                    <NavLink to="/" onClick={closeMenu}>Home</NavLink>
                    <NavLink to="/catalog" onClick={closeMenu}>Explore Courses</NavLink>
                    <a href="/#features" onClick={closeMenu}>Why SkillNest</a>
                    

                    <div className="mobile-nav-actions">
                        {isAuthenticated ? (
                            <>
                                <Link
                                    to={user?.role === "admin" ? "/admin/dashboard" : "/student/dashboard"}
                                    className="nav-login"
                                    onClick={closeMenu}
                                >
                                    Dashboard
                                </Link>
                                <button onClick={() => { logout(); closeMenu(); }}>
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link to="/login" className="nav-login" onClick={closeMenu}>
                                    Log In
                                </Link>
                                <Link to="/register" className="nav-register" onClick={closeMenu}>
                                    Get Started
                                </Link>
                            </>
                        )}
                    </div>
                </nav>

                <div className="navbar-actions">
                    {isAuthenticated ? (
                        <>
                            <Link
                                to={user?.role === "admin" ? "/admin/dashboard" : "/student/dashboard"}
                                className="nav-login"
                            >
                                <UserRound size={17} />
                                Dashboard
                            </Link>
                            <button className="nav-register" onClick={logout}>
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link to="/login" className="nav-login">Log In</Link>
                            <Link to="/register" className="nav-register">
                                Get Started <span>→</span>
                            </Link>
                        </>
                    )}
                </div>

                <button
                    className="mobile-menu-btn"
                    onClick={() => setMenuOpen(!menuOpen)}
                    aria-label="Toggle navigation"
                >
                    {menuOpen ? <X size={25} /> : <Menu size={25} />}
                </button>

            </div>
        </header>
    );
}