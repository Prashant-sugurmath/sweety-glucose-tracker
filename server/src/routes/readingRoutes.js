const express = require("express");

const protect = require("../middleware/authMiddleware");

const {
    validateReading,
    validateReadingId,
    validateDateFilter
} = require("../validators/readingValidator");

const {
    createReading,
    getReadings,
    getReadingById,
    updateReading,
    deleteReading
} = require("../controllers/readingController");

const router = express.Router();

// Protect every route in this router
router.use(protect);

router.get("/", validateDateFilter, getReadings);

router.post("/", validateReading, createReading);

router.get("/:id", validateReadingId, getReadingById);

router.put(
    "/:id",
    validateReadingId,
    validateReading,
    updateReading
);

router.delete("/:id", validateReadingId, deleteReading);

module.exports = router;