import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

import { Activity } from "lucide-react";

const CHART_SLOTS = [
    {
        key: "morning",
        label: "Morning (fasting)",
        color: "#0d9488"
    },
    {
        key: "after_breakfast",
        label: "After breakfast",
        color: "#3b82f6"
    },
    {
        key: "after_lunch",
        label: "After lunch",
        color: "#f59e0b"
    },
    {
        key: "after_dinner",
        label: "After dinner",
        color: "#8b5cf6"
    }
];

function prepareChartData(readings, startDate, endDate) {
    const grouped = new Map();

    // Include every calendar day in the report.
    const current = new Date(`${startDate}T00:00:00Z`);
    const end = new Date(`${endDate}T00:00:00Z`);

    while (current <= end) {
        const date = current.toISOString().slice(0, 10);

        grouped.set(date, {
            date,
            morning: null,
            after_breakfast: null,
            after_lunch: null,
            after_dinner: null
        });

        current.setUTCDate(current.getUTCDate() + 1);
    }

    for (const reading of readings) {
        const date = reading.reading_date.slice(0, 10);

        if (!grouped.has(date)) continue;

        if (!CHART_SLOTS.some(
            (slot) => slot.key === reading.time_slot
        )) {
            continue;
        }

        grouped.get(date)[reading.time_slot] =
            Number(reading.glucose_value);
    }

    return [...grouped.values()];
}

function formatChartDate(date) {
    return new Date(`${date}T00:00:00Z`)
        .toLocaleDateString("en-GB", {
            day: "numeric",
            month: "short",
            timeZone: "UTC"
        });
}

function GlucoseChart({
    readings = [],
    startDate,
    endDate
}) {
    const chartData = prepareChartData(
        readings,
        startDate,
        endDate
    );

    if (readings.length === 0) {
        return (
            <article className="card report-empty">
                <Activity size={40} />

                <h2>No trend data available</h2>

                <p className="muted-text">
                    Record glucose readings to view
                    your trends over time.
                </p>
            </article>
        );
    }

    return (
        <article className="card glucose-chart-card">

            <div className="section-heading">
                <div>
                    <h2>Glucose trends</h2>

                    <p className="muted-text">
                        Compare glucose measurements
                        across your daily time slots.
                    </p>
                </div>

                <Activity size={24} />
            </div>

            <div className="glucose-chart-container">
                <ResponsiveContainer
                    width="100%"
                    height="100%"
                >
                    <LineChart
                        data={chartData}
                        margin={{
                            top: 15,
                            right: 20,
                            left: 0,
                            bottom: 15
                        }}
                    >
                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="var(--border, #94a3b8)"
                            vertical={false}
                            opacity={0.5}
                        />

                        <XAxis
                            dataKey="date"
                            tickFormatter={formatChartDate}
                            tick={{
                                fill: "var(--text-secondary, #64748b)",
                                fontSize: 12
                            }}
                            minTickGap={25}
                            tickLine={false}
                        />

                        <YAxis
                            domain={[0, "auto"]}
                            tick={{
                                fill: "var(--text-secondary, #64748b)",
                                fontSize: 12
                            }}
                            tickLine={false}
                            width={45}
                        />

                        <Tooltip
                            labelFormatter={formatChartDate}
                            formatter={(value) =>
                                `${value} mg/dl`
                            }
                            contentStyle={{
                                background:
                                    "var(--surface, #ffffff)",
                                border:
                                    "1px solid var(--border, #d1d5db)",
                                borderRadius: "10px",
                                color:
                                    "var(--text-primary, #0f172a)"
                            }}
                        />

                        <Legend
                            wrapperStyle={{
                                paddingTop: "18px",
                                fontSize: "12px"
                            }}
                        />

                        {CHART_SLOTS.map((slot) => (
                            <Line
                                key={slot.key}
                                type="linear"
                                dataKey={slot.key}
                                name={slot.label}
                                stroke={slot.color}
                                strokeWidth={2.5}
                                dot={{ r: 3 }}
                                activeDot={{ r: 6 }}
                                connectNulls={false}
                            />
                        ))}
                    </LineChart>
                </ResponsiveContainer>
            </div>

            <p className="muted-text chart-footer">
                All measurements are displayed in mg/dl.
                Gaps indicate missing readings.
            </p>

        </article>
    );
}

export default GlucoseChart;