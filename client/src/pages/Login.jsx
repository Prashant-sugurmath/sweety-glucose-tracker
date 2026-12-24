import { useState } from "react";
import {
    Link,
    Navigate,
    useNavigate
} from "react-router-dom";

import {
    Droplet,
    Eye,
    EyeOff,
    LogIn
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import ThemeToggle from "../components/ThemeToggle";

function Login() {
    const navigate = useNavigate();

    const { login, isAuthenticated } = useAuth();

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));

        setError("");
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        setError("");

        if (!form.email.trim() || !form.password) {
            setError("Please enter your email and password.");
            return;
        }

        try {
            setSubmitting(true);

            await login({
                email: form.email.trim(),
                password: form.password
            });

            navigate("/dashboard", { replace: true });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Unable to log in. Please try again."
            );
        } finally {
            setSubmitting(false);
        }
    };

    if (isAuthenticated) {
        return <Navigate to="/dashboard" replace />;
    }

    return (
       <main className="auth-page">

    <div className="auth-theme-toggle">
        <ThemeToggle />
    </div>

    <div className="auth-wrapper">
                <div className="auth-brand">
                    <div className="brand-icon">
                        <Droplet size={32} />
                    </div>

                    <h1>Sweety</h1>

                    <p>Your personal blood glucose tracker</p>
                </div>

                <div className="card auth-card">
                    <h2>Welcome back</h2>

                    <p className="auth-subtitle">
                        Sign in to manage your glucose readings.
                    </p>

                    {error && (
                        <div className="error-message" role="alert">
                            {error}
                        </div>
                    )}

                    <form
                        className="auth-form"
                        onSubmit={handleSubmit}
                    >
                        <div className="form-group">
                            <label htmlFor="email">
                                Email address
                            </label>

                            <input
                                id="email"
                                type="email"
                                name="email"
                                placeholder="you@example.com"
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

                            <div className="password-field">
                                <input
                                    id="password"
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    name="password"
                                    placeholder="Enter your password"
                                    value={form.password}
                                    onChange={handleChange}
                                    autoComplete="current-password"
                                    required
                                />

                                <button
                                    type="button"
                                    className="password-toggle"
                                    aria-label={
                                        showPassword
                                            ? "Hide password"
                                            : "Show password"
                                    }
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                >
                                    {showPassword
                                        ? <EyeOff size={18} />
                                        : <Eye size={18} />
                                    }
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary auth-button"
                            disabled={submitting}
                        >
                            <LogIn size={18} />

                            {submitting
                                ? "Signing in..."
                                : "Sign in"
                            }
                        </button>
                    </form>

                    <p className="auth-footer">
                        Don't have an account?{" "}
                        <Link to="/register">
                            Create account
                        </Link>
                    </p>
                </div>
            </div>
        </main>
    );
}

export default Login;