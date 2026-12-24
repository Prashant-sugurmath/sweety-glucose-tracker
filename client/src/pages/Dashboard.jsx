import { useAuth } from "../context/AuthContext";

function Dashboard() {
    const { user } = useAuth();

    return (
        <div className="card">
            <h1>Welcome back, {user?.name}!</h1>

            <p style={{ marginTop: "10px" }}>
                You have successfully logged into Sweety.
            </p>

            <p style={{
                marginTop: "10px",
                color: "var(--text-secondary)"
            }}>
                Your glucose dashboard will appear here.
            </p>
        </div>
    );
}

export default Dashboard;