import { Link } from "react-router-dom";

function NotFound() {
    return (
        <main className="container">
            <div
                className="card"
                style={{ textAlign: "center" }}
            >
                <h1 style={{
                    fontSize: "64px",
                    color: "var(--primary)"
                }}>
                    404
                </h1>

                <h2>Page not found</h2>

                <p style={{ margin: "12px 0 24px" }}>
                    The page you are looking for does not exist.
                </p>

                <Link
                    to="/dashboard"
                    className="btn btn-primary"
                >
                    Go to Dashboard
                </Link>
            </div>
        </main>
    );
}

export default NotFound;