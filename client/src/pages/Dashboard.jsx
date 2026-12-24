import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Activity,
    TrendingUp,
    TrendingDown,
    ClipboardList,
    Sunrise,
    Coffee,
    Sun,
    Moon,
    Plus,
    CheckCircle2,
    Clock,
    RefreshCw
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../api/axios";

import StatCard from "../components/StatCard";

import {
    GLUCOSE_SLOTS,
    formatGlucose
} from "../utils/glucose";

import {
    getTodayDate,
    formatDisplayDate
} from "../utils/date";

const SLOT_ICONS = {
    morning: Sunrise,
    after_breakfast: Coffee,
    after_lunch: Sun,
    after_dinner: Moon
};

function Dashboard() {
    const { user } = useAuth();

    const [selectedDate, setSelectedDate] =
        useState(getTodayDate);

    const [report, setReport] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [refreshKey, setRefreshKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        const fetchDashboard = async () => {
            try {
                setLoading(true);
                setError("");
                setReport(null);

                const response = await api.get(
                    "/reports/daily",
                    {
                        params: {
                            date: selectedDate
                        },
                        signal: controller.signal
                    }
                );

                if (!controller.signal.aborted) {
                    setReport(response.data);
                }

            } catch (err) {
                if (controller.signal.aborted) {
                    return;
                }

                setError(
                    err.response?.data?.message ||
                    "Unable to load dashboard. Please try again."
                );

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchDashboard();

        return () => controller.abort();

    }, [selectedDate, refreshKey]);

    const readings = report?.readings || [];
    const count = Number(report?.count || 0);
    const completion = (count / 4) * 100;

    return (
        <section className="dashboard-page">

            {/* Welcome section */}
            <div className="dashboard-heading">
                <div>
                    <h1>
                        Welcome back, {user?.name}!
                    </h1>

                    <p className="muted-text">
                        Track your glucose readings,
                        one day at a time.
                    </p>
                </div>

                <Link
                    to={`/readings?date=${selectedDate}`}
                    className="btn btn-primary"
                >
                    <Plus size={18} />
                    Manage readings
                </Link>
            </div>

            {/* Date selection */}
            <div className="card dashboard-date-bar">

                <div>
                    <h3>Daily overview</h3>

                    <p className="muted-text">
                        {formatDisplayDate(selectedDate)}
                    </p>
                </div>

                <div className="dashboard-date-actions">

                    <input
                        type="date"
                        aria-label="Select report date"
                        value={selectedDate}
                        max={getTodayDate()}
                        onChange={(e) => {
                            if (
                                e.target.value &&
                                e.target.value <= getTodayDate()
                            ) {
                                setSelectedDate(e.target.value);
                            }
                        }}
                    />

                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() =>
                            setSelectedDate(getTodayDate())
                        }
                    >
                        Today
                    </button>

                    <button
                        type="button"
                        className="btn btn-secondary"
                        aria-label="Refresh dashboard"
                        title="Refresh dashboard"
                        onClick={() =>
                            setRefreshKey((previous) => previous + 1)
                        }
                        disabled={loading}
                    >
                        <RefreshCw size={18} />
                    </button>

                </div>
            </div>

            {/* Loading state */}
            {loading && (
                <div
                    className="card dashboard-state"
                    role="status"
                >
                    Loading your glucose overview...
                </div>
            )}

            {/* Error state */}
            {!loading && error && (
                <div
                    className="error-message dashboard-error"
                    role="alert"
                >
                    <p>{error}</p>

                    <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() =>
                            setRefreshKey((previous) => previous + 1)
                        }
                    >
                        Try again
                    </button>
                </div>
            )}

            {/* Dashboard content */}
            {!loading && !error && report && (
                <>

                    {/* Statistics */}
                    <div className="stats-grid">

                        <StatCard
                            title="Average glucose"
                            value={
                                count > 0
                                    ? formatGlucose(report.average)
                                    : "—"
                            }
                            unit="mg/dl"
                            icon={Activity}
                        />

                        <StatCard
                            title="Highest reading"
                            value={
                                count > 0
                                    ? report.highest
                                    : "—"
                            }
                            unit="mg/dl"
                            icon={TrendingUp}
                        />

                        <StatCard
                            title="Lowest reading"
                            value={
                                count > 0
                                    ? report.lowest
                                    : "—"
                            }
                            unit="mg/dl"
                            icon={TrendingDown}
                        />

                        <StatCard
                            title="Daily readings"
                            value={`${count} / 4`}
                            unit="Readings recorded"
                            icon={ClipboardList}
                        />

                    </div>

                    {/* Daily readings */}
                    <div className="card daily-readings-card">

                        <div className="section-heading">
                            <div>
                                <h2>Daily glucose readings</h2>

                                <p className="muted-text">
                                    Monitor your four daily time slots.
                                </p>
                            </div>
                        </div>

                        {/* Completion progress */}
                        <div className="reading-progress">

                            <div className="progress-heading">
                                <span>Daily completion</span>
                                <strong>{completion}%</strong>
                            </div>

                            <div
                                className="progress-track"
                                role="progressbar"
                                aria-label="Daily reading completion"
                                aria-valuemin={0}
                                aria-valuemax={4}
                                aria-valuenow={count}
                            >
                                <div
                                    className="progress-fill"
                                    style={{
                                        width: `${completion}%`
                                    }}
                                />
                            </div>

                        </div>

                        {/* Friendly empty state */}
                        {count === 0 && (
                            <div className="dashboard-empty">
                                <ClipboardList size={32} />

                                <h3>No readings recorded yet</h3>

                                <p>
                                    Add your first glucose reading
                                    for this date to get started.
                                </p>
                            </div>
                        )}

                        {/* Four time slots */}
                        <div className="slot-list">

                            {GLUCOSE_SLOTS.map((slot) => {

                                const reading = readings.find(
                                    (item) =>
                                        item.time_slot === slot.value
                                );

                                const Icon = SLOT_ICONS[slot.value];

                                return (
                                    <div
                                        className="slot-row"
                                        key={slot.value}
                                    >

                                        <div className="slot-info">

                                            <div className="slot-icon">
                                                <Icon size={22} />
                                            </div>

                                            <div>
                                                <h4>{slot.label}</h4>

                                                <p className="muted-text">
                                                    {reading
                                                        ? "Recorded"
                                                        : "Not recorded"}
                                                </p>
                                            </div>

                                        </div>

                                        <div className="slot-result">

                                            {reading ? (
                                                <>
                                                    <div className="slot-value">
                                                        {reading.glucose_value}

                                                        <span> mg/dl</span>
                                                    </div>

                                                    <CheckCircle2
                                                        size={20}
                                                        className="status-recorded"
                                                        aria-label="Recorded"
                                                    />
                                                </>
                                            ) : (
                                                <>
                                                    <span className="muted-text">
                                                        —
                                                    </span>

                                                    <Clock
                                                        size={20}
                                                        className="status-pending"
                                                        aria-label="Not recorded"
                                                    />
                                                </>
                                            )}

                                        </div>
                                    </div>
                                );
                            })}

                        </div>

                        {count === 4 && (
                            <div className="completion-message">
                                <CheckCircle2 size={20} />

                                All four glucose readings
                                have been recorded for this date.
                            </div>
                        )}

                    </div>

                </>
            )}

        </section>
    );
}

export default Dashboard;