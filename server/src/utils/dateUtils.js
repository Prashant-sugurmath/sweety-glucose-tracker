function getTodayDate() {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: process.env.APP_TIMEZONE || "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const year = parts.find(p => p.type === "year").value;
    const month = parts.find(p => p.type === "month").value;
    const day = parts.find(p => p.type === "day").value;

    return `${year}-${month}-${day}`;
}

function isValidDate(date) {
    if (
        typeof date !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
        date.startsWith("0000")
    ) {
        return false;
    }

    const parsedDate = new Date(`${date}T00:00:00Z`);

    return (
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date
    );
}
function getDailyRange(date) {
    return {
        startDate: date,
        endDate: date
    };
}

function getMonthToDateRange(date) {
    return {
        startDate: `${date.slice(0, 7)}-01`,
        endDate: date
    };
}

function getPreviousMonthRange(date) {
    const selectedDate = new Date(`${date}T00:00:00Z`);

    // Move to the first day of the selected month
    selectedDate.setUTCDate(1);

    // Move back one day to the previous month's last day
    selectedDate.setUTCDate(0);

    const endDate = selectedDate
        .toISOString()
        .slice(0, 10);

    // Move to the first day of the previous month
    selectedDate.setUTCDate(1);

    const startDate = selectedDate
        .toISOString()
        .slice(0, 10);

    return {
        startDate,
        endDate
    };
}

module.exports = {
    getTodayDate,
    isValidDate,
    getDailyRange,
    getMonthToDateRange,
    getPreviousMonthRange
};