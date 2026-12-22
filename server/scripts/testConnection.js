const pool = require("../src/config/db");

async function testConnection() {
    try {
        const result = await pool.query(`
            SELECT
                current_database() AS database,
                current_user AS username,
                NOW() AS server_time
        `);

        console.log("PostgreSQL connected successfully!");
        console.table(result.rows);
        
        const tables = await pool.query(`
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'public'
        AND table_type = 'BASE TABLE'
        ORDER BY table_name
`);

console.log("Available database tables:");
console.table(tables.rows);

    } catch (error) {
        console.error("Database connection failed:");
        console.error(error.message);
        process.exitCode = 1;

    } finally {
        await pool.end();
    }
}

testConnection();