export const getTodayDate = () => {
    const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const year = parts.find(
        (part) => part.type === "year"
    ).value;

    const month = parts.find(
        (part) => part.type === "month"
    ).value;

    const day = parts.find(
        (part) => part.type === "day"
    ).value;

    return `${year}-${month}-${day}`;
};

export const formatDisplayDate = (date) => {
    if (!date) return "";

    return new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "UTC"
    }).format(new Date(`${date}T00:00:00Z`));
};