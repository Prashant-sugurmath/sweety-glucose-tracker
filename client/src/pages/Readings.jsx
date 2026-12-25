import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import {
    RefreshCw,
    CheckCircle2
} from "lucide-react";

import ReadingForm from "../components/ReadingForm";
import ReadingsTable from "../components/ReadingsTable";
import Pagination from "../components/Pagination";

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

    // Reading states
    const [readings, setReadings] = useState([]);
    const [dailyReadings, setDailyReadings] = useState([]);

    const [editingReading, setEditingReading] =
        useState(null);

    // Loading states
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleting, setDeleting] = useState(false);

    // Message states
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Pagination states
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [pagination, setPagination] = useState(null);

    // Date filter
    const [showAllDates, setShowAllDates] =
        useState(false);

    const [refreshKey, setRefreshKey] = useState(0);

    const busy = loading || saving || deleting;

    // Fetch readings
    useEffect(() => {
        const controller = new AbortController();

        const fetchReadings = async () => {
            let redirectingPage = false;

            try {
                setLoading(true);
                setError("");
                setReadings([]);
                setDailyReadings([]);
                setPagination(null);
                setEditingReading(null);

                // Fetch paginated readings for the table.
                const data = await getReadings(
                    showAllDates ? undefined : selectedDate,
                    controller.signal,
                    page,
                    limit
                );

                if (controller.signal.aborted) return;

                const items = Array.isArray(data)
                    ? data
                    : data.readings;

                if (!Array.isArray(items)) {
                    throw new Error(
                        "Unexpected readings response."
                    );
                }

                // Handle deletion of the final record
                // on the current page.
                if (
                    data.pagination &&
                    page > Math.max(
                        1,
                        data.pagination.totalPages
                    )
                ) {
                    redirectingPage = true;

                    setPage(
                        Math.max(
                            1,
                            data.pagination.totalPages
                        )
                    );

                    return;
                }

                let dailyItems = items;

                // Fetch the selected day's readings
                // separately when viewing all dates.
                if (showAllDates) {
                    const dailyData = await getReadings(
                        selectedDate,
                        controller.signal,
                        1,
                        10
                    );

                    dailyItems = Array.isArray(dailyData)
                        ? dailyData
                        : dailyData.readings;

                    if (!Array.isArray(dailyItems)) {
                        throw new Error(
                            "Unexpected daily readings response."
                        );
                    }
                }

                if (controller.signal.aborted) return;

                setReadings(items);
                setDailyReadings(dailyItems);
                setPagination(data.pagination ?? null);

            } catch (err) {
                if (controller.signal.aborted) return;

                setError(
                    err.response?.data?.message ||
                    "Unable to load readings. Please try again."
                );

            } finally {
                if (
                    !controller.signal.aborted &&
                    !redirectingPage
                ) {
                    setLoading(false);
                }
            }
        };

        fetchReadings();

        return () => controller.abort();

    }, [
        selectedDate,
        refreshKey,
        page,
        limit,
        showAllDates
    ]);

    // Change selected date
    const handleDateChange = (date) => {
        if (!isValidDate(date)) {
            setError(
                "Please select a valid date that is not in the future."
            );
            return;
        }

        setSuccess("");
        setError("");
        setEditingReading(null);

        setPage(1);
        setShowAllDates(false);

        setSearchParams({ date });
    };

    // Change pagination page
    const handlePageChange = (newPage) => {
        if (
            !pagination ||
            newPage < 1 ||
            newPage > pagination.totalPages
        ) {
            return;
        }

        setEditingReading(null);
        setPage(newPage);
    };

    // Change records per page
    const handleLimitChange = (newLimit) => {
        setEditingReading(null);
        setLimit(newLimit);
        setPage(1);
    };

    // Switch between all dates and selected date
    const handleFilterChange = (allDates) => {
        setSuccess("");
        setError("");
        setEditingReading(null);

        setShowAllDates(allDates);
        setPage(1);
    };

    // Create or update reading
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

                setPage(1);
            }

            setEditingReading(null);

            setRefreshKey(
                (previous) => previous + 1
            );

        } finally {
            setSaving(false);
        }
    };

    // Edit existing reading
    const handleEdit = (reading) => {
        setSuccess("");
        setError("");

        // When editing from All Dates, switch to the
        // reading's actual date so the form receives
        // the correct daily readings.
        if (
            showAllDates ||
            reading.reading_date !== selectedDate
        ) {
            handleDateChange(reading.reading_date);

            // The user can select Edit again after
            // the selected day's readings are loaded.
            return;
        }

        setEditingReading(reading);

        document
            .getElementById("reading-form-section")
            ?.scrollIntoView({
                behavior: "smooth",
                block: "nearest"
            });
    };

    // Delete reading
    const handleDelete = async (reading) => {
        const confirmed = window.confirm(
            `Delete your ${getSlotLabel(
                reading.time_slot
            )} reading from ${formatDisplayDate(
                reading.reading_date
            )}? This action cannot be undone.`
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

            {/* Page heading */}
            <div className="dashboard-heading">
                <div>
                    <h1>Glucose readings</h1>

                    <p className="muted-text">
                        Record and manage your daily
                        glucose measurements.
                    </p>
                </div>
            </div>

            {/* Date selector and filter */}
            <div className="card dashboard-date-bar">

                <div>
                    <h3>
                        {showAllDates
                            ? "All readings"
                            : "Selected date"}
                    </h3>

                    <p className="muted-text">
                        {showAllDates
                            ? "Viewing your complete glucose history"
                            : formatDisplayDate(selectedDate)}
                    </p>
                </div>

                <div className="dashboard-date-actions">

                    {/* Date filter toggle */}
                    <div className="reading-filter-toggle">

                        <button
                            type="button"
                            className={
                                showAllDates ? "active" : ""
                            }
                            aria-pressed={showAllDates}
                            disabled={busy}
                            onClick={() =>
                                handleFilterChange(true)
                            }
                        >
                            All Dates
                        </button>

                        <button
                            type="button"
                            className={
                                !showAllDates ? "active" : ""
                            }
                            aria-pressed={!showAllDates}
                            disabled={busy}
                            onClick={() =>
                                handleFilterChange(false)
                            }
                        >
                            Selected Date
                        </button>

                    </div>

                    {/* Date input */}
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
                        disabled={busy || showAllDates}
                    />

                    {/* Today button */}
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

                    {/* Refresh button */}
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

                    {/* Reading form */}
                    <div id="reading-form-section">

                        {showAllDates && (
                            <p
                                className="muted-text"
                                style={{
                                    marginBottom: "12px"
                                }}
                            >
                                Recording readings for{" "}
                                {formatDisplayDate(selectedDate)}.
                                Switch to Selected Date to
                                choose another day.
                            </p>
                        )}

                        <ReadingForm
                            key={`${selectedDate}-${editingReading?.id || "new"}-${refreshKey}`}
                            selectedDate={selectedDate}
                            readings={dailyReadings}
                            editingReading={editingReading}
                            onSubmit={handleSave}
                            onCancel={() =>
                                setEditingReading(null)
                            }
                            saving={saving || deleting}
                        />
                    </div>

                    {/* Readings table and pagination */}
                    <div style={{ minWidth: 0 }}>

                        {showAllDates && (
                            <p
                                className="muted-text"
                                style={{
                                    marginBottom: "12px"
                                }}
                            >
                                Select Edit on a reading to
                                open its date, then select
                                Edit again to modify it.
                            </p>
                        )}

                        <ReadingsTable
                            readings={readings}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            busy={busy}
                        />

                        {/* Pagination controls */}
                        {pagination && (
                            <Pagination
                                pagination={pagination}
                                onPageChange={
                                    handlePageChange
                                }
                                onLimitChange={
                                    handleLimitChange
                                }
                                loading={busy}
                            />
                        )}

                    </div>

                </div>
            )}

        </section>
    );
}

export default Readings;