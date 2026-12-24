import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
    RefreshCw,
    CheckCircle2
} from "lucide-react";

import ReadingForm from "../components/ReadingForm";
import ReadingsTable from "../components/ReadingsTable";

import {
    getReadings,
    createReading,
    updateReading,
    deleteReading
} from "../api/readingsApi";

import {
    getTodayDate,
    formatDisplayDate
} from "../utils/date";

import { getSlotLabel } from "../utils/glucose";

function isValidDate(value) {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const date = new Date(`${value}T00:00:00Z`);

    return (
        !Number.isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value &&
        value <= getTodayDate()
    );
}

function Readings() {
    const [searchParams, setSearchParams] =
        useSearchParams();

    const dateParam = searchParams.get("date");

    const selectedDate = isValidDate(dateParam)
        ? dateParam
        : getTodayDate();

    const [readings, setReadings] = useState([]);
    const [editingReading, setEditingReading] =
        useState(null);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [refreshKey, setRefreshKey] = useState(0);

    const busy = loading || saving || deleting;

    useEffect(() => {
        const controller = new AbortController();

        const fetchReadings = async () => {
            try {
                setLoading(true);
                setError("");
                setReadings([]);
                setEditingReading(null);

                const data = await getReadings(
                    selectedDate,
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    const items = Array.isArray(data)
                        ? data
                        : data.readings;

                    if (!Array.isArray(items)) {
                        throw new Error(
                            "Unexpected readings response."
                        );
                    }

                    setReadings(items);
                }

            } catch (err) {
                if (controller.signal.aborted) return;

                setError(
                    err.response?.data?.message ||
                    "Unable to load readings. Please try again."
                );

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchReadings();

        return () => controller.abort();

    }, [selectedDate, refreshKey]);

    const handleDateChange = (date) => {
        if (!isValidDate(date)) {
            setError("Please select a valid date that is not in the future.");
            return;
        }

        setSuccess("");
        setError("");
        setEditingReading(null);

        setSearchParams({ date });
    };

    const handleSave = async (readingData) => {
        setSaving(true);
        setSuccess("");

        try {
            if (editingReading) {
                await updateReading(
                    editingReading.id,
                    readingData
                );

                setSuccess(
                    "Reading updated successfully."
                );

            } else {
                await createReading(readingData);

                setSuccess(
                    "Reading added successfully."
                );
            }

            setEditingReading(null);

            setRefreshKey(
                (previous) => previous + 1
            );

        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (reading) => {
        setEditingReading(reading);
        setSuccess("");
        setError("");

        document
            .getElementById("reading-form-section")
            ?.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });
    };

    const handleDelete = async (reading) => {
        const confirmed = window.confirm(
            `Delete your ${getSlotLabel(reading.time_slot)} reading? This action cannot be undone.`
        );

        if (!confirmed) return;

        setDeleting(true);
        setError("");
        setSuccess("");

        try {
            await deleteReading(reading.id);

            setEditingReading(null);

            setSuccess(
                "Reading deleted successfully."
            );

            setRefreshKey(
                (previous) => previous + 1
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete reading. Please try again."
            );

        } finally {
            setDeleting(false);
        }
    };

    return (
        <section className="readings-page">

            <div className="dashboard-heading">
                <div>
                    <h1>Glucose readings</h1>

                    <p className="muted-text">
                        Record and manage your daily glucose measurements.
                    </p>
                </div>
            </div>

            {/* Date selector */}
            <div className="card dashboard-date-bar">

                <div>
                    <h3>Selected date</h3>

                    <p className="muted-text">
                        {formatDisplayDate(selectedDate)}
                    </p>
                </div>

                <div className="dashboard-date-actions">

                    <input
                        type="date"
                        aria-label="Select reading date"
                        value={selectedDate}
                        max={getTodayDate()}
                        onChange={(event) => {
                            if (event.target.value) {
                                handleDateChange(
                                    event.target.value
                                );
                            }
                        }}
                        disabled={busy}
                    />

                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() =>
                            handleDateChange(getTodayDate())
                        }
                        disabled={busy}
                    >
                        Today
                    </button>

                    <button
                        type="button"
                        className="btn btn-secondary"
                        title="Refresh readings"
                        aria-label="Refresh readings"
                        onClick={() =>
                            setRefreshKey(
                                (previous) => previous + 1
                            )
                        }
                        disabled={busy}
                    >
                        <RefreshCw size={18} />
                    </button>

                </div>
            </div>

            {/* Success message */}
            {success && (
                <div
                    className="reading-success"
                    role="status"
                >
                    <CheckCircle2 size={20} />
                    {success}
                </div>
            )}

            {/* Error message */}
            {error && (
                <div
                    className="error-message dashboard-error"
                    role="alert"
                >
                    <span>{error}</span>

                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() =>
                            setRefreshKey(
                                (previous) => previous + 1
                            )
                        }
                        disabled={busy}
                    >
                        Refresh
                    </button>
                </div>
            )}

            {/* Loading state */}
            {loading && (
                <div
                    className="card dashboard-state"
                    role="status"
                >
                    Loading your readings...
                </div>
            )}

            {/* Main content */}
            {!loading && !error && (
                <div className="readings-layout">

                    <div id="reading-form-section">
                        <ReadingForm
                            key={`${selectedDate}-${editingReading?.id || "new"}-${refreshKey}`}
                            selectedDate={selectedDate}
                            readings={readings}
                            editingReading={editingReading}
                            onSubmit={handleSave}
                            onCancel={() =>
                                setEditingReading(null)
                            }
                            saving={saving || deleting}
                        />
                    </div>

                    <ReadingsTable
                        readings={readings}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        busy={busy}
                    />

                </div>
            )}

        </section>
    );
}

export default Readings;