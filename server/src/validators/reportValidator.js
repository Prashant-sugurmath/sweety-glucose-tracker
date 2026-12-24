const {
    getTodayDate,
    isValidDate
} = require("../utils/dateUtils");

function validateReportDate(req, res, next) {
    const { date } = req.query;

    if (date === undefined || date === "") {
        return res.status(400).json({
            message: "Please select a report date."
        });
    }

    if (!isValidDate(date) || date < "0001-02-01") {
        return res.status(400).json({
            message: "Please enter a valid report date (YYYY-MM-DD)."
        });
    }

    if (date > getTodayDate()) {
        return res.status(400).json({
            message: "Date cannot be in the future."
        });
    }

    next();
}

module.exports = {
    validateReportDate
};