const {
    isValidDate,
    getDailyRange,
    getMonthToDateRange,
    getPreviousMonthRange
} = require("../../src/utils/dateUtils");

describe("Date utility functions", () => {

    test("Accepts a valid calendar date", () => {
        expect(isValidDate("2026-12-23")).toBe(true);
    });

    test("Rejects an invalid calendar date", () => {
        expect(isValidDate("2026-02-30")).toBe(false);
    });

    test("Rejects an invalid date format", () => {
        expect(isValidDate("23-12-2026")).toBe(false);
    });

    test("Returns the correct daily range", () => {
        expect(getDailyRange("2026-12-23")).toEqual({
            startDate: "2026-12-23",
            endDate: "2026-12-23"
        });
    });

    test("Returns the correct month-to-date range", () => {
        expect(
            getMonthToDateRange("2026-12-23")
        ).toEqual({
            startDate: "2026-12-01",
            endDate: "2026-12-23"
        });
    });

    test("Returns the complete previous month", () => {
        expect(
            getPreviousMonthRange("2026-12-23")
        ).toEqual({
            startDate: "2026-11-01",
            endDate: "2026-11-30"
        });
    });

    test("Handles previous-year transitions", () => {
        expect(
            getPreviousMonthRange("2026-01-15")
        ).toEqual({
            startDate: "2025-12-01",
            endDate: "2025-12-31"
        });
    });

    test("Handles February in a non-leap year", () => {
        expect(
            getPreviousMonthRange("2026-03-15")
        ).toEqual({
            startDate: "2026-02-01",
            endDate: "2026-02-28"
        });
    });

    test("Handles February in a leap year", () => {
        expect(
            getPreviousMonthRange("2028-03-15")
        ).toEqual({
            startDate: "2028-02-01",
            endDate: "2028-02-29"
        });
    });

});