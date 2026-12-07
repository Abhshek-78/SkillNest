import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Get currently logged-in user
    const fetchCurrentUser = async () => {
        try {
            const token = localStorage.getItem("token");

            if (!token) {
                setUser(null);
                return;
            }

            const response = await api.get("/auth/me");

            setUser(response.data.user);

        } catch (error) {
            console.error(
                "Authentication check failed:",
                error.response?.data?.message || error.message
            );

            localStorage.removeItem("token");
            setUser(null);

        } finally {
            setLoading(false);
        }
    };

    // Check login when application starts
    useEffect(() => {
        fetchCurrentUser();
    }, []);

    // Register student
    const register = async (userData) => {
        const response = await api.post(
            "/auth/register",
            userData
        );

        const { token, user } = response.data;

        localStorage.setItem("token", token);
        setUser(user);

        return user;
    };

    // Login user
    const login = async (credentials) => {
        const response = await api.post(
            "/auth/login",
            credentials
        );

        const { token, user } = response.data;

        localStorage.setItem("token", token);
        setUser(user);

        return user;
    };

    // Logout user
    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
    };

    const value = {
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === "admin",
        isStudent: user?.role === "student",
        register,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};

// Custom hook
export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used inside AuthProvider"
        );
    }

    return context;
};