const pool = require("../config/db");

const {
    getDailyRange,
    getMonthToDateRange,
    getPreviousMonthRange
} = require("../utils/dateUtils");

// Common function to calculate report statistics
async function getReportStats(userId, startDate, endDate) {
    const result = await pool.query(
        `SELECT
            MAX(glucose_value) AS highest,
            MIN(glucose_value) AS lowest,
            ROUND(AVG(glucose_value), 1) AS average,
            COUNT(*)::int AS count
         FROM readings
         WHERE user_id = $1
           AND reading_date BETWEEN $2 AND $3`,
        [userId, startDate, endDate]
    );

    const stats = result.rows[0];

    return {
        highest: stats.highest,
        lowest: stats.lowest,
        average: stats.average === null
            ? null
            : Number(stats.average),
        count: stats.count
    };
}

// Daily report
async function getDailyReport(req, res, next) {
    try {
        const userId = req.user.id;
        const { date } = req.query;

        const { startDate, endDate } = getDailyRange(date);

        const result = await pool.query(
            `SELECT
                id,
                reading_date::text AS reading_date,
                time_slot,
                glucose_value,
                MAX(glucose_value) OVER () AS highest,
                MIN(glucose_value) OVER () AS lowest,
                ROUND(AVG(glucose_value) OVER (), 1) AS average,
                COUNT(*) OVER ()::int AS count
             FROM readings
             WHERE user_id = $1
               AND reading_date = $2
             ORDER BY CASE time_slot
                WHEN 'morning' THEN 1
                WHEN 'after_breakfast' THEN 2
                WHEN 'after_lunch' THEN 3
                WHEN 'after_dinner' THEN 4
             END`,
            [userId, date]
        );

        const firstRow = result.rows[0];

        const stats = firstRow
            ? {
                highest: firstRow.highest,
                lowest: firstRow.lowest,
                average: Number(firstRow.average),
                count: firstRow.count
            }
            : {
                highest: null,
                lowest: null,
                average: null,
                count: 0
            };

        const readings = result.rows.map(row => ({
            id: row.id,
            reading_date: row.reading_date,
            time_slot: row.time_slot,
            glucose_value: row.glucose_value
        }));

        return res.status(200).json({
            reportType: "daily",
            startDate,
            endDate,
            ...stats,
            readings,
            message: stats.count === 0
                ? "No readings recorded for this date."
                : "Daily report generated successfully."
        });

    } catch (error) {
        next(error);
    }
}

// Month-to-date report
async function getMonthToDateReport(req, res, next) {
    try {
        const userId = req.user.id;
        const { date } = req.query;

        const { startDate, endDate } =
            getMonthToDateRange(date);

        const stats = await getReportStats(
            userId,
            startDate,
            endDate
        );

        return res.status(200).json({
            reportType: "month-to-date",
            startDate,
            endDate,
            ...stats,
            message: stats.count === 0
                ? "No readings recorded for this period."
                : "Month-to-date report generated successfully."
        });

    } catch (error) {
        next(error);
    }
}

// Previous month report
async function getMonthlyReport(req, res, next) {
    try {
        const userId = req.user.id;
        const { date } = req.query;

        const { startDate, endDate } =
            getPreviousMonthRange(date);

        const stats = await getReportStats(
            userId,
            startDate,
            endDate
        );

        return res.status(200).json({
            reportType: "monthly",
            startDate,
            endDate,
            ...stats,
            message: stats.count === 0
                ? "No readings recorded for this period."
                : "Monthly report generated successfully."
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    getDailyReport,
    getMonthToDateReport,
    getMonthlyReport
};