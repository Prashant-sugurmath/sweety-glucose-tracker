import {
    Pencil,
    Trash2,
    ClipboardList
} from "lucide-react";

import {
    GLUCOSE_SLOTS,
    getSlotLabel
} from "../utils/glucose";

function ReadingsTable({
    readings,
    onEdit,
    onDelete,
    busy
}) {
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
        <article className="card readings-table-card">

            <div className="section-heading">
                <div>
                    <h2>Daily readings</h2>

                    <p className="muted-text">
                        View and manage your recorded values.
                    </p>
                </div>

                <span className="reading-count">
                    {readings.length} / 4
                </span>
            </div>

            <div className="reading-progress">
                <div className="progress-heading">
                    <span>Daily completion</span>
                    <strong>
                        {readings.length * 25}%
                    </strong>
                </div>

                <div
                    className="progress-track"
                    role="progressbar"
                    aria-label="Daily reading completion"
                    aria-valuemin={0}
                    aria-valuemax={4}
                    aria-valuenow={readings.length}
                >
                    <div
                        className="progress-fill"
                        style={{
                            width: `${readings.length * 25}%`
                        }}
                    />
                </div>
            </div>

            {readings.length === 0 ? (
                <div className="dashboard-empty">
                    <ClipboardList size={36} />

                    <h3>No readings recorded</h3>

                    <p>
                        Add your first glucose reading
                        for this date using the form.
                    </p>
                </div>
            ) : (
                <div className="table-responsive">

                    <table className="readings-table">
                        <thead>
                            <tr>
                                <th>Time slot</th>
                                <th>Glucose (mg/dl)</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {sortedReadings.map((reading) => (
                                <tr key={reading.id}>

                                    <td>
                                        {getSlotLabel(
                                            reading.time_slot
                                        )}
                                    </td>

                                    <td className="table-glucose-value">
                                        {reading.glucose_value}
                                    </td>

                                    <td>
                                        <div className="table-actions">

                                            <button
                                                type="button"
                                                className="action-button edit-button"
                                                title="Edit reading"
                                                aria-label={`Edit ${getSlotLabel(reading.time_slot)} reading`}
                                                onClick={() =>
                                                    onEdit(reading)
                                                }
                                                disabled={busy}
                                            >
                                                <Pencil size={17} />
                                            </button>

                                            <button
                                                type="button"
                                                className="action-button delete-button"
                                                title="Delete reading"
                                                aria-label={`Delete ${getSlotLabel(reading.time_slot)} reading`}
                                                onClick={() =>
                                                    onDelete(reading)
                                                }
                                                disabled={busy}
                                            >
                                                <Trash2 size={17} />
                                            </button>

                                        </div>
                                    </td>

                                </tr>
                            ))}
                        </tbody>
                    </table>

                </div>
            )}

        </article>
    );
}

export default ReadingsTable;