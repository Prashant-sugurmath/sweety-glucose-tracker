import {
    Sunrise,
    Coffee,
    Sun,
    Moon
} from "lucide-react";

import {
    GLUCOSE_SLOTS,
    getSlotLabel
} from "../utils/glucose";

const SLOT_ICONS = [
    Sunrise,
    Coffee,
    Sun,
    Moon
];

function DailyReportTable({ readings = [] }) {
    const sortedReadings = [...readings].sort(
        (a, b) =>
            GLUCOSE_SLOTS.findIndex(
                (slot) => slot.value === a.time_slot
            ) -
            GLUCOSE_SLOTS.findIndex(
                (slot) => slot.value === b.time_slot
            )
    );

    return (
        <article className="card report-details-card">
            <div className="section-heading">
                <div>
                    <h2>Daily reading breakdown</h2>

                    <p className="muted-text">
                        Individual glucose measurements
                        for the selected date.
                    </p>
                </div>
            </div>

            <div className="table-responsive">
                <table className="readings-table">
                    <thead>
                        <tr>
                            <th>Time slot</th>
                            <th>Glucose value (mg/dl)</th>
                        </tr>
                    </thead>

                    <tbody>
                        {sortedReadings.map((reading) => {
                            const slotIndex =
                                GLUCOSE_SLOTS.findIndex(
                                    (slot) =>
                                        slot.value === reading.time_slot
                                );

                            const Icon =
                                SLOT_ICONS[slotIndex] || Sun;

                            return (
                                <tr key={reading.id || reading.time_slot}>
                                    <td>
                                        <div className="report-slot">
                                            <div className="report-slot-icon">
                                                <Icon size={20} />
                                            </div>

                                            <span>
                                                {getSlotLabel(
                                                    reading.time_slot
                                                )}
                                            </span>
                                        </div>
                                    </td>

                                    <td className="table-glucose-value">
                                        {reading.glucose_value}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </article>
    );
}

export default DailyReportTable;