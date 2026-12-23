const {
    getTodayDate,
    isValidDate
} = require("../utils/dateUtils");

const SLOT_LABELS = {
    morning: "Morning (fasting)",
    after_breakfast: "After breakfast",
    after_lunch: "After lunch",
    after_dinner: "After dinner"
};

const VALID_SLOTS = Object.keys(SLOT_LABELS);

function validateReading(req, res, next) {
    const {
        reading_date,
        time_slot,
        glucose_value
    } = req.body || {};

    // Rule 1: Value is required
    if (
        glucose_value === undefined ||
        glucose_value === null ||
        glucose_value === ""
    ) {
        return res.status(400).json({
            message: "Please enter a glucose value."
        });
    }

    // Rule 2: Whole number between 40 and 600
    if (
        !Number.isInteger(glucose_value) ||
        glucose_value < 40 ||
        glucose_value > 600
    ) {
        return res.status(400).json({
            message:
                "Value must be a whole number between 40 and 600 mg/dl."
        });
    }

    // Validate date format
    if (!isValidDate(reading_date)) {
        return res.status(400).json({
            message: "Please enter a valid date (YYYY-MM-DD)."
        });
    }

    // Rule 5: No future dates
    if (reading_date > getTodayDate()) {
        return res.status(400).json({
            message: "Date cannot be in the future."
        });
    }

    // Validate time slot
    if (!VALID_SLOTS.includes(time_slot)) {
        return res.status(400).json({
            message: "Please select a valid time slot."
        });
    }

    next();
}

function validateReadingId(req, res, next) {
    const rawId = req.params.id;
    const id = Number(rawId);

    if (
        !/^[1-9]\d*$/.test(rawId) ||
        !Number.isSafeInteger(id) ||
        id > 2147483647
    ) {
        return res.status(400).json({
            message: "Invalid reading ID."
        });
    }

    next();
}

function validateDateFilter(req, res, next) {
    const { date } = req.query;

    if (date !== undefined && !isValidDate(date)) {
        return res.status(400).json({
            message: "Please enter a valid date (YYYY-MM-DD)."
        });
    }

    next();
}

module.exports = {
    validateReading,
    validateReadingId,
    validateDateFilter,
    SLOT_LABELS
};