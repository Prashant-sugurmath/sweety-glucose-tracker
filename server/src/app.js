const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const readingRoutes = require("./routes/readingRoutes");
const reportRoutes = require("./routes/reportRoutes");
require("dotenv").config();

const pool = require("./config/db");

const {
    notFound,
    errorHandler
} = require("./middleware/errorMiddleware");

const app = express();

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL
}));

app.use(express.json({ limit: "100kb" }));

// Root route
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Welcome to Sweety API"
    });
});

// Health check route
app.get("/api/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");

        res.status(200).json({
            status: "ok",
            message: "Sweety API is running",
            database: "connected"
        });
    } catch (error) {
        res.status(503).json({
            status: "error",
            message: "Database is unavailable"
        });
    }
});
// Authnetication routes
app.use("/api/auth", authRoutes);

//Reading routes

app.use("/api/readings", readingRoutes);

// Report routes
app.use("/api/reports", reportRoutes);

// Error handling middleware
app.use(notFound);
app.use(errorHandler);

module.exports = app;