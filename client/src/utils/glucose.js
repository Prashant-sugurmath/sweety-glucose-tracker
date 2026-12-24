export const GLUCOSE_SLOTS = [
    {
        value: "morning",
        label: "Morning (fasting)"
    },
    {
        value: "after_breakfast",
        label: "After breakfast"
    },
    {
        value: "after_lunch",
        label: "After lunch"
    },
    {
        value: "after_dinner",
        label: "After dinner"
    }
];

export const getSlotLabel = (slot) => {
    return GLUCOSE_SLOTS.find(
        (item) => item.value === slot
    )?.label || slot;
};

export const formatGlucose = (value) => {
    if (value === null || value === undefined) {
        return "—";
    }

    return Number(value).toFixed(1);
};