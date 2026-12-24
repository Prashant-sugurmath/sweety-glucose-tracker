const request = require("supertest");
const { randomUUID } = require("crypto");

const app = require("../../src/app");
const pool = require("../../src/config/db");

const runId = randomUUID();

const testUser = {
    name: "Test Patient",
    email: `patient-${runId}@example.com`,
    password: "SweetyTest@123"
};

const secondUser = {
    name: "Second Patient",
    email: `second-${runId}@example.com`,
    password: "SweetyTest@123"
};

const date = "2026-12-23";

let token;
let secondToken;

function addReading(body, authToken = token) {
    return request(app)
        .post("/api/readings")
        .set("Authorization", `Bearer ${authToken}`)
        .send(body);
}

function getReport(type, selectedDate, authToken = token) {
    return request(app)
        .get(`/api/reports/${type}`)
        .query({ date: selectedDate })
        .set("Authorization", `Bearer ${authToken}`);
}

beforeAll(async () => {
    const result = await pool.query(
        "SELECT current_database() AS name"
    );

    if (result.rows[0].name !== "sweety_test_db") {
        throw new Error(
            "Tests must run against sweety_test_db"
        );
    }

    const response = await request(app)
        .post("/api/auth/register")
        .send(testUser);

    expect(response.statusCode).toBe(201);

    const login = await request(app)
        .post("/api/auth/login")
        .send({
            email: testUser.email,
            password: testUser.password
        });

    expect(login.statusCode).toBe(200);
    expect(login.body.token).toEqual(expect.any(String));

    token = login.body.token;

    const registration = await request(app)
        .post("/api/auth/register")
        .send(secondUser);

    expect(registration.statusCode).toBe(201);

    const secondLogin = await request(app)
        .post("/api/auth/login")
        .send({
            email: secondUser.email,
            password: secondUser.password
        });

    expect(secondLogin.statusCode).toBe(200);
    expect(secondLogin.body.token)
        .toEqual(expect.any(String));

    secondToken = secondLogin.body.token;
});

afterAll(async () => {
    try {
        const result = await pool.query(
            "SELECT current_database() AS name"
        );

        if (result.rows[0].name === "sweety_test_db") {
            await pool.query(
                `DELETE FROM readings
                 WHERE user_id IN (
                    SELECT id FROM users
                    WHERE email IN ($1, $2)
                 )`,
                [testUser.email, secondUser.email]
            );

            await pool.query(
                `DELETE FROM users
                 WHERE email IN ($1, $2)`,
                [testUser.email, secondUser.email]
            );
        }
    } finally {
        await pool.end();
    }
});

describe("Authentication API", () => {

    test("Rejects incorrect login password", async () => {
        const response = await request(app)
            .post("/api/auth/login")
            .send({
                email: testUser.email,
                password: "WrongPassword123"
            });

        expect(response.statusCode).toBe(401);
    });

    test("Rejects unauthenticated requests", async () => {
        const response = await request(app)
            .get("/api/readings");

        expect(response.statusCode).toBe(401);
    });

});

describe("Reading validation", () => {

    test.each([39, 601, 120.5])(
        "Rejects invalid glucose value %s",
        async (value) => {
            const response = await addReading({
                reading_date: date,
                time_slot: "morning",
                glucose_value: value
            });

            expect(response.statusCode).toBe(400);
        }
    );

    test("Rejects missing glucose value", async () => {
        const response = await addReading({
            reading_date: date,
            time_slot: "morning"
        });

        expect(response.statusCode).toBe(400);
    });

    test("Rejects future readings", async () => {
        const response = await addReading({
            reading_date: "2099-01-01",
            time_slot: "morning",
            glucose_value: 120
        });

        expect(response.statusCode).toBe(400);
    });

});

describe("Readings CRUD", () => {

    const crudDate = "2026-12-22";
    let readingId;

    test("Creates a valid reading", async () => {
        const response = await addReading({
            reading_date: crudDate,
            time_slot: "morning",
            glucose_value: 120
        });

        expect(response.statusCode).toBe(201);

        expect(response.body.reading)
            .toHaveProperty("id");

        readingId = response.body.reading.id;
    });

    test("Rejects duplicate reading slots", async () => {
        const response = await addReading({
            reading_date: crudDate,
            time_slot: "morning",
            glucose_value: 150
        });

        expect([400, 409])
            .toContain(response.statusCode);
    });

    test("Updates an existing reading", async () => {
        const response = await request(app)
            .put(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${token}`)
            .send({
                reading_date: crudDate,
                time_slot: "morning",
                glucose_value: 135
            });

        expect(response.statusCode).toBe(200);

        expect(response.body.reading.glucose_value)
            .toBe(135);
    });

    test("Prevents another user from editing it", async () => {
        const response = await request(app)
            .put(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${secondToken}`)
            .send({
                reading_date: crudDate,
                time_slot: "morning",
                glucose_value: 200
            });

        expect([403, 404])
            .toContain(response.statusCode);

        const result = await pool.query(
            `SELECT glucose_value
             FROM readings WHERE id = $1`,
            [readingId]
        );

        expect(result.rows[0].glucose_value).toBe(135);
    });

    test("Deletes an existing reading", async () => {
        const response = await request(app)
            .delete(`/api/readings/${readingId}`)
            .set("Authorization", `Bearer ${token}`);

        expect([200, 204])
            .toContain(response.statusCode);

        const result = await pool.query(
            "SELECT id FROM readings WHERE id = $1",
            [readingId]
        );

        expect(result.rowCount).toBe(0);
    });

});

describe("Report generation", () => {

    beforeAll(async () => {
        const readings = [
            ["2026-12-23", "morning", 115],
            ["2026-12-23", "after_breakfast", 145],
            ["2026-12-23", "after_lunch", 160],
            ["2026-12-23", "after_dinner", 135],
            ["2026-12-01", "morning", 120],
            ["2026-11-01", "morning", 100],
            ["2026-11-30", "after_lunch", 180]
        ];

        for (const [reading_date, time_slot, glucose_value]
            of readings) {

            const response = await addReading({
                reading_date,
                time_slot,
                glucose_value
            });

            expect(response.statusCode).toBe(201);
        }

        const secondReading = await addReading({
            reading_date: date,
            time_slot: "morning",
            glucose_value: 300
        }, secondToken);

        expect(secondReading.statusCode).toBe(201);
    });

    test("Rejects a fifth reading on the same date", async () => {
        const response = await addReading({
            reading_date: date,
            time_slot: "morning",
            glucose_value: 200
        });

        expect([400, 409])
            .toContain(response.statusCode);

        const report = await getReport("daily", date);

        expect(report.body.count).toBe(4);
    });

    test("Calculates correct daily statistics", async () => {
        const response = await getReport("daily", date);

        expect(response.statusCode).toBe(200);

        expect(response.body).toMatchObject({
            reportType: "daily",
            startDate: date,
            endDate: date,
            highest: 160,
            lowest: 115,
            average: 138.8,
            count: 4
        });

        expect(response.body.readings).toHaveLength(4);
    });

    test("Calculates correct month-to-date statistics",
        async () => {

        const response = await getReport(
            "month-to-date", date
        );

        expect(response.statusCode).toBe(200);

        expect(response.body).toMatchObject({
            startDate: "2026-12-01",
            endDate: date,
            highest: 160,
            lowest: 115,
            average: 135,
            count: 5
        });
    });

    test("Calculates correct previous-month statistics",
        async () => {

        const response = await getReport("monthly", date);

        expect(response.statusCode).toBe(200);

        expect(response.body).toMatchObject({
            startDate: "2026-11-01",
            endDate: "2026-11-30",
            highest: 180,
            lowest: 100,
            average: 140,
            count: 2
        });
    });

    test("Handles empty reports correctly", async () => {
        const response = await getReport(
            "daily", "2026-01-01"
        );

        expect(response.statusCode).toBe(200);

        expect(response.body).toMatchObject({
            highest: null,
            lowest: null,
            average: null,
            count: 0,
            readings: []
        });
    });

    test("Reports contain only the authenticated user's data",
        async () => {

        const response = await getReport(
            "daily", date, secondToken
        );

        expect(response.statusCode).toBe(200);

        expect(response.body).toMatchObject({
            highest: 300,
            lowest: 300,
            average: 300,
            count: 1
        });
    });

    test("Rejects invalid report dates", async () => {
        const response = await getReport(
            "daily", "2026-02-30"
        );

        expect(response.statusCode).toBe(400);
    });

});