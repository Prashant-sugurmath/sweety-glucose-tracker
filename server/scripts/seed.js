require("dotenv").config();

const bcrypt = require("bcrypt");
const pool = require("../src/config/db");
const DEMO_USER = {
    name: "Sweety Demo",
    email: "demo@sweety.example",
    password: "Sweety@123"
};

const TIME_SLOTS = [
    {
        slot: "morning",
        min: 90,
        max: 135
    },
    {
        slot: "after_breakfast",
        min: 115,
        max: 175
    },
    {
        slot: "after_lunch",
        min: 125,
        max: 190
    },
    {
        slot: "after_dinner",
        min: 110,
        max: 165
    }
];

function getRandomValue(min, max) {
    return Math.floor(
        Math.random() * (max - min + 1)
    ) + min;
}

function getTodayDate() {
    const formatter = new Intl.DateTimeFormat("en-CA", {
        timeZone: process.env.APP_TIMEZONE || "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    });

    const parts = formatter.formatToParts(new Date());

    const year = parts.find(p => p.type === "year").value;
    const month = parts.find(p => p.type === "month").value;
    const day = parts.find(p => p.type === "day").value;

    return `${year}-${month}-${day}`;
}

async function seedDatabase() {
    let client;

    try {
        if (process.env.NODE_ENV === "production") {
            throw new Error(
                "Demo seeding is disabled in production."
            );
        }

        client = await pool.connect();

        await client.query("BEGIN");

        console.log("Starting database seeding...");

        // Hash the demo password.
        const passwordHash = await bcrypt.hash(
            DEMO_USER.password,
            10
        );

        // Create demo user if one does not exist.
        const userResult = await client.query(
            `INSERT INTO users (
                name,
                email,
                password_hash
            )
            VALUES ($1, $2, $3)
            ON CONFLICT (email)
            DO NOTHING
            RETURNING id`,
            [
                DEMO_USER.name,
                DEMO_USER.email,
                passwordHash
            ]
        );

        let userId;

        if (userResult.rows.length > 0) {
            userId = userResult.rows[0].id;

            console.log("Demo user created.");
        } else {
            const existingUser = await client.query(
                `SELECT id, password_hash
                 FROM users
                 WHERE email = $1`,
                [DEMO_USER.email]
            );

            const user = existingUser.rows[0];

            const passwordMatches = await bcrypt.compare(
                DEMO_USER.password,
                user.password_hash
            );

            if (!passwordMatches) {
                throw new Error(
                    "Demo email already belongs to an account " +
                    "with a different password. Seeding cancelled."
                );
            }

            userId = user.id;

            console.log("Demo user already exists.");
        }

        // Generate dates from two months ago until today.
        const today = getTodayDate();

        const [year, month] = today.split("-").map(Number);

        const current = new Date(
            Date.UTC(year, month - 3, 1)
        );

        const end = new Date(`${today}T00:00:00Z`);

        let insertedCount = 0;
        let skippedCount = 0;

        while (current <= end) {
            const readingDate = current
                .toISOString()
                .slice(0, 10);

            for (const timeSlot of TIME_SLOTS) {
                const glucoseValue = getRandomValue(
                    timeSlot.min,
                    timeSlot.max
                );

                const result = await client.query(
                    `INSERT INTO readings (
                        user_id,
                        reading_date,
                        time_slot,
                        glucose_value
                    )
                    VALUES ($1, $2, $3, $4)
                    ON CONFLICT (
                        user_id,
                        reading_date,
                        time_slot
                    )
                    DO NOTHING`,
                    [
                        userId,
                        readingDate,
                        timeSlot.slot,
                        glucoseValue
                    ]
                );

                if (result.rowCount === 1) {
                    insertedCount++;
                } else {
                    skippedCount++;
                }
            }

            current.setUTCDate(
                current.getUTCDate() + 1
            );
        }

        await client.query("COMMIT");

        console.log("\nDatabase seeding completed!");
        console.log("-----------------------------");
        console.log(`Demo user ID: ${userId}`);
        console.log(`Readings inserted: ${insertedCount}`);
        console.log(`Existing readings skipped: ${skippedCount}`);

        console.log("\nDemo login credentials:");
        console.log(`Email: ${DEMO_USER.email}`);
        console.log(`Password: ${DEMO_USER.password}`);
        console.log("\n========================================");
console.log(" NEXT STEPS - START SWEETY");
console.log("========================================");

console.log("\n1. Start the backend server:");
console.log("   npm run dev");

console.log("\n2. Open a NEW terminal and start the frontend:");
console.log("   cd ../client");
console.log("   npm run dev");

console.log("\n3. Open the application in your browser:");
console.log("   http://localhost:5173");

console.log("\n4. Log in using the demo credentials above.");

console.log("\nKeep both terminals running while using Sweety.");
console.log("========================================\n");

    } catch (error) {
        if (client) {
            await client.query("ROLLBACK");
        }

        console.error(
            "Database seeding failed:",
            error.message
        );

        process.exitCode = 1;

    } finally {
        if (client) {
            client.release();
        }

        await pool.end();
    }
}

seedDatabase();