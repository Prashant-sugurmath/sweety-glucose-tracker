import { Droplet } from "lucide-react";

function App() {
    return (
        <main className="container">
            <div className="card">
                <Droplet
                    size={40}
                    color="var(--primary)"
                />

                <h1>Sweety</h1>

                <p>
                    Your personal blood glucose tracker.
                </p>

                <p
                    style={{
                        marginTop: "16px",
                        color: "var(--text-secondary)"
                    }}
                >
                    Frontend setup completed successfully.
                </p>

                <button
                    className="btn btn-primary"
                    style={{ marginTop: "20px" }}
                >
                    Get Started
                </button>
            </div>
        </main>
    );
}

export default App;