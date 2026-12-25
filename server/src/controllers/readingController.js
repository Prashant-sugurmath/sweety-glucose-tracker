const pool = require("../config/db");
const { SLOT_LABELS } = require("../validators/readingValidator");

// Common columns returned by our APIs
const READING_COLUMNS = `
    id,
    reading_date::text AS reading_date,
    time_slot,
    glucose_value,
    created_at,
    updated_at
`;

// Sort readings by actual time-slot order
const SLOT_ORDER = `
    CASE time_slot
        WHEN 'morning' THEN 1
        WHEN 'after_breakfast' THEN 2
        WHEN 'after_lunch' THEN 3
        WHEN 'after_dinner' THEN 4
    END
`;

// Handle duplicate slot or daily limit conflicts
async function sendConflict(res, userId, date, slot, excludeId = null) {
    const result = await pool.query(
        `SELECT COUNT(*)::int AS count
         FROM readings
         WHERE user_id = $1
           AND reading_date = $2
           AND ($3::int IS NULL OR id <> $3)`,
        [userId, date, excludeId]
    );

    if (result.rows[0].count >= 4) {
        return res.status(409).json({
            message: "You can add only 4 readings per day."
        });
    }

    return res.status(409).json({
        message:
            `You already have an ${SLOT_LABELS[slot]} reading for this date.`
    });
}

// CREATE a reading
async function createReading(req, res, next) {
    const userId = req.user.id;

    const {
        reading_date,
        time_slot,
        glucose_value
    } = req.body;

    try {
        const result = await pool.query(
            `INSERT INTO readings
                (user_id, reading_date, time_slot, glucose_value)
             VALUES ($1, $2, $3, $4)
             RETURNING ${READING_COLUMNS}`,
            [userId, reading_date, time_slot, glucose_value]
        );

        return res.status(201).json({
            message: "Reading added successfully.",
            reading: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            try {
                return await sendConflict(
                    res, userId, reading_date, time_slot
                );
            } catch (conflictError) {
                return next(conflictError);
            }
        }

        next(error);
    }
}

// READ all personal readings
const getReadings = async (req, res, next) => {
    try {
        const userId = req.user.id;
        const { date } = req.query;

        const page = Number(req.query.page ?? 1);
        const limit = Number(req.query.limit ?? 10);

        // Validate pagination parameters.
        if (
            !Number.isSafeInteger(page) ||
            page < 1 ||
            !Number.isSafeInteger(limit) ||
            limit < 1 ||
            limit > 100
        ) {
            return res.status(400).json({
                message:
                    "Page must be a positive integer and " +
                    "limit must be between 1 and 100."
            });
        }

        const offset = (page - 1) * limit;

        if (!Number.isSafeInteger(offset)) {
            return res.status(400).json({
                message: "Invalid page number."
            });
        }

        // Always restrict readings to the logged-in user.
        let whereClause = "WHERE user_id = $1";

        const values = [userId];

        // Preserve existing date filtering.
        if (date) {
            values.push(date);

            whereClause +=
                ` AND reading_date = $${values.length}::date`;
        }

        // Query 1: Count all matching readings.
        const countResult = await pool.query(
            `SELECT COUNT(*)::int AS total
             FROM readings
             ${whereClause}`,
            values
        );

        const totalRecords = countResult.rows[0].total;

        const totalPages = Math.ceil(
            totalRecords / limit
        );

        // Query 2: Fetch only the requested page.
        const readingValues = [
            ...values,
            limit,
            offset
        ];

        const limitPosition = values.length + 1;
        const offsetPosition = values.length + 2;

        const result = await pool.query(
            `SELECT
                id,
                user_id,
                reading_date::text AS reading_date,
                time_slot,
                glucose_value,
                created_at,
                updated_at
             FROM readings
             ${whereClause}
             ORDER BY
                reading_date DESC,
                CASE time_slot
                    WHEN 'morning' THEN 1
                    WHEN 'after_breakfast' THEN 2
                    WHEN 'after_lunch' THEN 3
                    WHEN 'after_dinner' THEN 4
                    ELSE 5
                END,
                id DESC
             LIMIT $${limitPosition}
             OFFSET $${offsetPosition}`,
            readingValues
        );

        return res.status(200).json({
            count: result.rows.length,
            readings: result.rows,

            pagination: {
                currentPage: page,
                limit,
                totalRecords,
                totalPages,
                hasNextPage: page < totalPages,
                hasPreviousPage:
                    page > 1 && totalPages > 0
            }
        });

    } catch (error) {
        next(error);
    }
};

// READ a single reading
async function getReadingById(req, res, next) {
    try {
        const result = await pool.query(
            `SELECT ${READING_COLUMNS}
             FROM readings
             WHERE id = $1 AND user_id = $2`,
            [req.params.id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            reading: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
}

// UPDATE a reading
async function updateReading(req, res, next) {
    const userId = req.user.id;
    const readingId = req.params.id;

    const {
        reading_date,
        time_slot,
        glucose_value
    } = req.body;

    try {
        const result = await pool.query(
            `UPDATE readings
             SET reading_date = $1,
                 time_slot = $2,
                 glucose_value = $3,
                 updated_at = CURRENT_TIMESTAMP
             WHERE id = $4 AND user_id = $5
             RETURNING ${READING_COLUMNS}`,
            [
                reading_date,
                time_slot,
                glucose_value,
                readingId,
                userId
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        return res.status(200).json({
            message: "Reading updated successfully.",
            reading: result.rows[0]
        });

    } catch (error) {
        if (error.code === "23505") {
            try {
                return await sendConflict(
                    res,
                    userId,
                    reading_date,
                    time_slot,
                    readingId
                );
            } catch (conflictError) {
                return next(conflictError);
            }
        }

        next(error);
    }
}

// DELETE a reading
async function deleteReading(req, res, next) {
    try {
        const result = await pool.query(
            `DELETE FROM readings
             WHERE id = $1 AND user_id = $2
             RETURNING id`,
            [req.params.id, req.user.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                message: "Reading not found."
            });
        }

        return res.status(204).send();

    } catch (error) {
        next(error);
    }
}

module.exports = {
    createReading,
    getReadings,
    getReadingById,
    updateReading,
    deleteReading
};