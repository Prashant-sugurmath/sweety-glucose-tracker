import { useState } from "react";
import { Plus, Save, X } from "lucide-react";

import {
    GLUCOSE_SLOTS,
    getSlotLabel
} from "../utils/glucose";

import { getTodayDate } from "../utils/date";

function ReadingForm({
    selectedDate,
    readings,
    editingReading,
    onSubmit,
    onCancel,
    saving
}) {
    const [timeSlot, setTimeSlot] = useState(
        editingReading?.time_slot ||
        GLUCOSE_SLOTS.find(
            (slot) => !readings.some(
                (reading) =>
                    reading.time_slot === slot.value
            )
        )?.value || "morning"
    );

    const [glucoseValue, setGlucoseValue] = useState(
        editingReading?.glucose_value?.toString() || ""
    );

    const [error, setError] = useState("");

    const isEditing = Boolean(editingReading);
    const isFull = readings.length >= 4 && !isEditing;

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError("");

        // Rule 1: Value is required
        if (!glucoseValue.trim()) {
            setError("Please enter a glucose value.");
            return;
        }

        const value = Number(glucoseValue);

        // Rule 2: Whole number between 40 and 600
        if (
            !Number.isInteger(value) ||
            value < 40 ||
            value > 600
        ) {
            setError(
                "Value must be a whole number between 40 and 600 mg/dl."
            );
            return;
        }

        // Validate selected date
        if (!selectedDate) {
            setError("Please select a date.");
            return;
        }

        // Rule 5: No future dates
        if (selectedDate > getTodayDate()) {
            setError("Date cannot be in the future.");
            return;
        }

        // Validate time slot
        if (!GLUCOSE_SLOTS.some(
            (slot) => slot.value === timeSlot
        )) {
            setError("Please select a valid time slot.");
            return;
        }

        // Rule 4: Maximum four readings
        if (isFull) {
            setError(
                "You can add only 4 readings per day."
            );
            return;
        }

        // Rule 3: No duplicate time slots
        const duplicate = readings.some(
            (reading) =>
                reading.time_slot === timeSlot &&
                reading.id !== editingReading?.id
        );

        if (duplicate) {
            setError(
                `You already have an ${getSlotLabel(timeSlot)} reading for this date.`
            );
            return;
        }

        try {
            await onSubmit({
                reading_date: selectedDate,
                time_slot: timeSlot,
                glucose_value: value
            });

            setGlucoseValue("");
            setError("");

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save reading. Please try again."
            );
        }
    };

    return (
        <article className="card reading-form-card">

            <div className="section-heading">
                <div>
                    <h2>
                        {isEditing
                            ? "Edit reading"
                            : "Add new reading"}
                    </h2>

                    <p className="muted-text">
                        {isEditing
                            ? "Update your recorded glucose value."
                            : "Record your glucose measurement."}
                    </p>
                </div>
            </div>

            <form
                className="reading-form"
                onSubmit={handleSubmit}
                noValidate
            >
                <div className="form-group">
                    <label htmlFor="reading-date">
                        Reading date
                    </label>

                    <input
                        id="reading-date"
                        type="date"
                        value={selectedDate}
                        readOnly
                    />

                    <small className="muted-text">
                        Change the date using the selector above.
                    </small>
                </div>

                <div className="form-group">
                    <label htmlFor="time-slot">
                        Time slot
                    </label>

                    <select
                        id="time-slot"
                        value={timeSlot}
                        onChange={(event) => {
                            setTimeSlot(event.target.value);
                            setError("");
                        }}
                        disabled={saving || isFull}
                    >
                        {GLUCOSE_SLOTS.map((slot) => {
                            const occupied = readings.some(
                                (reading) =>
                                    reading.time_slot === slot.value &&
                                    reading.id !== editingReading?.id
                            );

                            return (
                                <option
                                    key={slot.value}
                                    value={slot.value}
                                    disabled={occupied}
                                >
                                    {slot.label}
                                    {occupied ? " (Recorded)" : ""}
                                </option>
                            );
                        })}
                    </select>
                </div>

                <div className="form-group">
                    <label htmlFor="glucose-value">
                        Glucose value (mg/dl)
                    </label>

                    <input
                        id="glucose-value"
                        type="number"
                        min="40"
                        max="600"
                        step="1"
                        placeholder="e.g. 120"
                        value={glucoseValue}
                        onChange={(event) => {
                            setGlucoseValue(event.target.value);
                            setError("");
                        }}
                        disabled={saving || isFull}
                    />

                    <small className="muted-text">
                        Enter a whole number between 40 and 600.
                    </small>
                </div>

                {isFull && (
                    <div className="reading-notice">
                        You can add only 4 readings per day.
                        Edit or delete an existing reading if needed.
                    </div>
                )}

                {error && (
                    <div
                        className="error-message"
                        role="alert"
                    >
                        {error}
                    </div>
                )}

                <div className="reading-form-actions">
                    <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={saving || isFull}
                    >
                        {isEditing
                            ? <Save size={18} />
                            : <Plus size={18} />}

                        {saving
                            ? "Saving..."
                            : isEditing
                                ? "Save changes"
                                : "Add reading"}
                    </button>

                    {isEditing && (
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={onCancel}
                            disabled={saving}
                        >
                            <X size={18} />
                            Cancel
                        </button>
                    )}
                </div>
            </form>
        </article>
    );
}

export default ReadingForm;