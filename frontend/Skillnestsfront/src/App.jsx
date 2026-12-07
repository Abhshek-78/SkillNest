import { useAuth } from "./context/AuthContext";

function App() {

    const {
        user,
        loading,
        isAuthenticated,
        isAdmin,
        login,
        logout
    } = useAuth();

    const handleLogin = async () => {
        try {
            await login({
                email: "student@example.com",
                password: "YourStudentPassword123"
            });

            alert("Login successful!");

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Login failed"
            );
        }
    };

    if (loading) {
        return <h2>Checking authentication...</h2>;
    }

    return (
        <div style={{ padding: "40px" }}>

            <h1>SkillNest Authentication Test</h1>

            <p>
                Authenticated: {isAuthenticated ? "Yes" : "No"}
            </p>

            {user && (
                <>
                    <h3>Welcome, {user.name}</h3>
                    <p>Email: {user.email}</p>
                    <p>Role: {user.role}</p>
                    <p>Admin: {isAdmin ? "Yes" : "No"}</p>

                    <button onClick={logout}>
                        Logout
                    </button>
                </>
            )}

            {!isAuthenticated && (
                <button onClick={handleLogin}>
                    Test Student Login
                </button>
            )}

        </div>
    );
}

export default App;