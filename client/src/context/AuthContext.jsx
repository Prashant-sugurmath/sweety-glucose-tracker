import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import {
    loginUser,
    registerUser,
    getCurrentUser
} from "../api/authApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initializeAuth = async () => {
            const token = localStorage.getItem("token");

            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const data = await getCurrentUser();

                setUser(data.user ?? data);
            } catch  {
                localStorage.removeItem("token");
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        initializeAuth();
    }, []);

    const login = async (credentials) => {
        const data = await loginUser(credentials);

        if (!data.token) {
            throw new Error("Login token was not received.");
        }

        localStorage.setItem("token", data.token);

        try {
            const profile = await getCurrentUser();
            setUser(profile.user ?? profile);
        } catch (error) {
            localStorage.removeItem("token");
            setUser(null);
            throw error;
        }

        return data;
    };

    const register = async (userData) => {
        return await registerUser(userData);
    };

    const logout = () => {
        localStorage.removeItem("token");
        setUser(null);
    };

    const value = {
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            "useAuth must be used within AuthProvider"
        );
    }

    return context;
}