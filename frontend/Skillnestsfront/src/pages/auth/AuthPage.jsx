import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, GraduationCap } from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import "./AuthPage.css";

const passwordScore = (password) => {
    if (!password) return 0;

    return [
        /.{8,}/,
        /[A-Z]/,
        /[0-9]/,
        /[^A-Za-z0-9]/
    ].filter((rule) => rule.test(password)).length;
};

const passwordLabels = [
    "Enter your password",
    "Weak password",
    "Okay password",
    "Good password",
    "Strong password"
];

export default function AuthPage({ mode }) {

    const isRegister = mode === "register";

    const navigate = useNavigate();

    const { login, register } = useAuth();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [showPassword, setShowPassword] = useState(false);
    const [agree, setAgree] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const score = passwordScore(form.password);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));

        setError("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        if (isRegister && form.name.trim().length < 2) {
            setError("Please enter your full name.");
            return;
        }

        if (form.password.length < 8) {
            setError("Password must contain at least 8 characters.");
            return;
        }

        if (isRegister && !agree) {
            setError("Please accept the Terms and Privacy Policy.");
            return;
        }

        try {
            setLoading(true);

            let user;

            if (isRegister) {
                const registrationData = {
                name: form.name.trim(),
                email: form.email.trim(),
                password: form.password
            };

            console.log("Registration data:", {
            ...registrationData,
            password: "********"
            });

            user = await register(registrationData);

            console.log("Registration response:", user);
            } else {
                user = await login({
                    email: form.email.trim(),
                    password: form.password
                });
            }

            // Redirect according to user role
            if (user.role === "admin") {
                navigate("/admin/dashboard", {
                    replace: true
                });
            } else {
                navigate("/student/dashboard", {
                    replace: true
                });
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">

            {/* LEFT SIDEBAR */}

            <aside className="auth-sidebar">

                <div className="sidebar-decoration sidebar-decoration-one" />
                <div className="sidebar-decoration sidebar-decoration-two" />

                <div className="sidebar-top">

                    <Link to="/" className="auth-logo">
                        <GraduationCap size={30} />
                        <span>SkillNest</span>
                    </Link>

                    <Link to="/" className="back-home">
                        ← Back to Home
                    </Link>

                </div>

                <div className="sidebar-content">

                    <span className="sidebar-label">
                        LEARN. BUILD. GROW.
                    </span>

                    <h1>
                        Accelerate your portfolio in hours,
                        not semesters.
                    </h1>

                    <ul>
                        <li>
                            <span>✓</span>
                            Access 50+ free starter workshops
                        </li>

                        <li>
                            <span>✓</span>
                            Earn verified project certificates
                        </li>

                        <li>
                            <span>✓</span>
                            Learn directly from industry builders
                        </li>
                    </ul>

                </div>

                <div className="testimonial">

                    <p>
                        "The weekend Docker & CI/CD workshop
                        helped me ship my capstone project and
                        ace my technical interview."
                    </p>

                    <div className="testimonial-user">

                        <div className="avatar">
                            SR
                        </div>

                        <div>
                            <strong>Siddharth Rao</strong>
                            <span>CS Undergrad, Batch of 2027</span>
                        </div>

                    </div>

                </div>

            </aside>


            {/* RIGHT FORM SECTION */}

            <main className="auth-main">

                <div className="auth-form-wrapper">

                    {/* MOBILE LOGO */}

                    <Link to="/" className="mobile-logo">
                        <GraduationCap size={28} />
                        SkillNest
                    </Link>


                    {/* LOGIN / REGISTER TABS */}

                    <div className="auth-tabs">

                        <Link
                            to="/register"
                            className={isRegister ? "active" : ""}
                        >
                            Create Account
                        </Link>

                        <Link
                            to="/login"
                            className={!isRegister ? "active" : ""}
                        >
                            Log In
                        </Link>

                    </div>


                    <div className="auth-heading">

                        <h2>
                            {isRegister
                                ? "Join SkillNest for Free"
                                : "Welcome back"
                            }
                        </h2>

                        <p>
                            {isRegister
                                ? "Start learning with your university or personal email."
                                : "Log in to continue your learning."
                            }
                        </p>

                    </div>


                    {/* FORM */}

                    <form onSubmit={handleSubmit}>

                        {isRegister && (

                            <div className="form-group">

                                <label htmlFor="name">
                                    Full Name
                                </label>

                                <input
                                    id="name"
                                    type="text"
                                    name="name"
                                    placeholder="Enter your full name"
                                    value={form.name}
                                    onChange={handleChange}
                                    autoComplete="name"
                                    required
                                    minLength={2}
                                />

                            </div>

                        )}


                        <div className="form-group">

                            <label htmlFor="email">
                                Email Address
                            </label>

                            <input
                                id="email"
                                type="email"
                                name="email"
                                placeholder="you@university.edu"
                                value={form.email}
                                onChange={handleChange}
                                autoComplete="email"
                                required
                            />

                        </div>


                        <div className="form-group">

                            <label htmlFor="password">
                                Password
                            </label>

                            <div className="password-wrapper">

                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Enter your password"
                                    value={form.password}
                                    onChange={handleChange}
                                    autoComplete={
                                        isRegister
                                            ? "new-password"
                                            : "current-password"
                                    }
                                    required
                                    minLength={8}
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                >
                                    {showPassword
                                        ? <EyeOff size={18} />
                                        : <Eye size={18} />
                                    }
                                </button>

                            </div>

                        </div>


                        {/* PASSWORD STRENGTH */}

                        {isRegister && (

                            <div className="password-strength">

                                <div className="strength-bars">

                                    {[1, 2, 3, 4].map((item) => (

                                        <span
                                            key={item}
                                            className={
                                                item <= score
                                                    ? `strength-${score}`
                                                    : ""
                                            }
                                        />

                                    ))}

                                </div>

                                <p>
                                    {passwordLabels[score]}
                                </p>

                            </div>

                        )}


                        {/* TERMS */}

                        {isRegister && (

                            <label className="terms-label">

                                <input
                                    type="checkbox"
                                    checked={agree}
                                    onChange={(e) => setAgree(e.target.checked)}
                                />

                                <span>
                                    I agree to SkillNest's Terms of Service
                                    and Privacy Policy.
                                </span>

                            </label>

                        )}


                        {/* LOGIN ERROR */}

                        {error && (

                            <div className="auth-error">
                                {error}
                            </div>

                        )}


                        {/* SUBMIT BUTTON */}

                        <button
                            type="submit"
                            className="auth-submit"
                            disabled={
                                loading ||
                                (isRegister && !agree)
                            }
                        >

                            {loading ? (
                                <>
                                    <span className="auth-spinner" />
                                    Please wait...
                                </>
                            ) : (
                                isRegister
                                    ? "Create Free Account"
                                    : "Log In"
                            )}

                        </button>

                    </form>


                    <p className="auth-switch">

                        {isRegister
                            ? "Already have an account?"
                            : "New here?"
                        }

                        {" "}

                        <Link
                            to={isRegister ? "/login" : "/register"}
                        >
                            {isRegister
                                ? "Log in"
                                : "Create an account"
                            }
                        </Link>

                    </p>

                </div>

            </main>

        </div>
    );
}