import { useEffect, useState } from "react";

import {
    CalendarDays,
    CalendarRange,
    Calendar,
    ChartColumn,
    RefreshCw
} from "lucide-react";

import {
    getDailyReport,
    getMonthToDateReport,
    getMonthlyReport
} from "../api/reportsApi";

import {
    getTodayDate,
    formatDisplayDate
} from "../utils/date";

import ReportStats from "../components/ReportStats";
import DailyReportTable from "../components/DailyReportTable";
import GlucoseChart from "../components/GlucoseChart";

const REPORT_TYPES = [
    {
        value: "daily",
        label: "Daily",
        icon: CalendarDays
    },
    {
        value: "month-to-date",
        label: "Month-to-date",
        icon: CalendarRange
    },
    {
        value: "monthly",
        label: "Previous-month",
        icon: Calendar
    }
];

const REPORT_FETCHERS = {
    daily: getDailyReport,
    "month-to-date": getMonthToDateReport,
    monthly: getMonthlyReport
};

function getReportRange(type, date) {
    if (type === "daily") {
        return {
            start: date,
            end: date
        };
    }

    if (type === "month-to-date") {
        return {
            start: `${date.slice(0, 7)}-01`,
            end: date
        };
    }

    const [year, month] = date.split("-").map(Number);

    const start = new Date(
        Date.UTC(year, month - 2, 1)
    );

    const end = new Date(
        Date.UTC(year, month - 1, 0)
    );

    return {
        start: start.toISOString().slice(0, 10),
        end: end.toISOString().slice(0, 10)
    };
}

function Reports() {
    const [selectedDate, setSelectedDate] =
        useState(getTodayDate);

    const [reportType, setReportType] =
        useState("daily");

    const [report, setReport] = useState(null);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const [refreshKey, setRefreshKey] = useState(0);

    const range = getReportRange(
        reportType,
        selectedDate
    );

    useEffect(() => {
        const controller = new AbortController();

        const fetchReport = async () => {
            try {
                setLoading(true);
                setError("");
                setReport(null);

                const fetcher =
                    REPORT_FETCHERS[reportType];

                const data = await fetcher(
                    selectedDate,
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    setReport(data);
                }

            } catch (err) {
                if (controller.signal.aborted) return;

                setError(
                    err.response?.data?.message ||
                    "Unable to load the report. Please try again."
                );

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchReport();

        return () => controller.abort();

    }, [selectedDate, reportType, refreshKey]);

    const handleDateChange = (event) => {
        const date = event.target.value;

        if (!date || date > getTodayDate()) {
            return;
        }

        setSelectedDate(date);
    };

    const hasReadings =
        report && Number(report.count) > 0;

    return (
        <section className="reports-page">

            <div className="dashboard-heading">
                <div>
                    <h1>Glucose reports</h1>

                    <p className="muted-text">
                        Understand your glucose readings
                        and track your progress over time.
                    </p>
                </div>
            </div>

            <div className="card report-controls">

                <div className="report-date-row">
                    <div>
                        <h3>Selected date</h3>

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
                            onChange={handleDateChange}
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
                            aria-label="Refresh report"
                            title="Refresh report"
                            onClick={() =>
                                setRefreshKey(
                                    (previous) => previous + 1
                                )
                            }
                        >
                            <RefreshCw size={18} />
                        </button>
                    </div>
                </div>

                <div
                    className="report-tabs"
                    role="group"
                    aria-label="Report type"
                >
                    {REPORT_TYPES.map(
                        ({ value, label, icon: Icon }) => (
                            <button
                                type="button"
                                key={value}
                                className={`report-tab ${
                                    reportType === value
                                        ? "active"
                                        : ""
                                }`}
                                aria-pressed={
                                    reportType === value
                                }
                                onClick={() =>
                                    setReportType(value)
                                }
                            >
                                <Icon size={18} />
                                {label}
                            </button>
                        )
                    )}
                </div>

                <div className="report-period">
                    <CalendarRange size={19} />

                    <div>
                        <strong>Report period</strong>

                        <p>
                            {formatDisplayDate(range.start)}

                            {range.start !== range.end &&
                                ` – ${formatDisplayDate(range.end)}`
                            }
                        </p>
                          {reportType === "monthly" && (
            <p className="muted-text">
                Shows the complete calendar month
                preceding the selected date.
            </p>
        )}
                    </div>
                </div>

            </div>

            {loading && (
                <div
                    className="card dashboard-state"
                    role="status"
                >
                    Loading your report...
                </div>
            )}

            {!loading && error && (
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
                    >
                        Try again
                    </button>
                </div>
            )}

            {!loading && !error && report && (
                <>
                    <ReportStats report={report} />

                    {!hasReadings ? (
                        <article className="card report-empty">
                            <ChartColumn size={44} />

                            <h2>No readings available</h2>

                            <p className="muted-text">
                                There are no glucose readings
                                for the selected period.
                            </p>

                            <p className="muted-text">
                                Try selecting a different date
                                or record some new readings.
                            </p>
                        </article>
                    ) : reportType === "daily" ? (
    <DailyReportTable
        readings={report.readings || []}
    />
) : (
    <>
        <GlucoseChart
            readings={report.readings || []}
            startDate={range.start}
            endDate={range.end}
        />

        <article className="card report-details-card">
            <h2>Report summary</h2>

            <p className="muted-text">
                You recorded {report.count} glucose
                measurements during this period.
                Your average glucose reading was{" "}
                {Number(report.average).toFixed(1)}
                {" "}mg/dl.
            </p>
        </article>
    </>
)}
                </> 
            )}

        </section>
    );
}

export default Reports;