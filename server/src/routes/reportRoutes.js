const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
    validateReportDate
} = require("../validators/reportValidator");

const {
    getDailyReport,
    getMonthToDateReport,
    getMonthlyReport
} = require("../controllers/reportController");

const router = express.Router();

// All report routes require authentication
router.use(protect);

// All report routes require a valid selected date
router.use(validateReportDate);

router.get("/daily", getDailyReport);

router.get("/month-to-date", getMonthToDateReport);

router.get("/monthly", getMonthlyReport);

module.exports = router;