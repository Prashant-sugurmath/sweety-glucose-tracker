require("dotenv").config();

const app = require("./app");
const pool = require("./config/db");

const PORT = process.env.PORT || 5000;

async function startServer() {
    try {
            if (
        !process.env.JWT_SECRET ||
        process.env.JWT_SECRET.length < 32
    ) {
        throw new Error(
            "JWT_SECRET must contain at least 32 characters."
        );
    }
        await pool.query("SELECT 1");

        console.log("PostgreSQL connected successfully");

        app.listen(PORT, () => {
            console.log(
                `Sweety API running on http://localhost:${PORT}`
            );
        });

    } catch (error) {
        console.error(
            "Failed to start server:",
            error.message
        );

        await pool.end();
        process.exitCode = 1;
    }
}

startServer();