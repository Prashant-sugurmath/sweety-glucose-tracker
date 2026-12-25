import {
    Activity,
    TrendingUp,
    TrendingDown,
    ClipboardList
} from "lucide-react";

function ReportStats({ report }) {
    const stats = [
        {
            label: "Average glucose",
            value: report.average == null
                ? "—"
                : Number(report.average).toFixed(1),
            unit: "mg/dl",
            icon: Activity
        },
        {
            label: "Highest reading",
            value: report.highest ?? "—",
            unit: "mg/dl",
            icon: TrendingUp
        },
        {
            label: "Lowest reading",
            value: report.lowest ?? "—",
            unit: "mg/dl",
            icon: TrendingDown
        },
        {
            label: "Total readings",
            value: report.count ?? 0,
            unit: "Readings recorded",
            icon: ClipboardList
        }
    ];

    return (
        <div className="report-stats-grid">
            {stats.map(({ label, value, unit, icon: Icon }) => (
                <article
                    className="card report-stat-card"
                    key={label}
                >
                    <div className="report-stat-heading">
                        <span className="muted-text">
                            {label}
                        </span>

                        <div className="report-stat-icon">
                            <Icon size={22} />
                        </div>
                    </div>

                    <strong className="report-stat-value">
                        {value}
                    </strong>

                    <span className="muted-text">
                        {unit}
                    </span>
                </article>
            ))}
        </div>
    );
}

export default ReportStats;