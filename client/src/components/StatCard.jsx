function StatCard({
    title,
    value,
    unit,
    icon: Icon
}) {
    return (
        <article className="card stat-card">

            <div className="stat-card-header">
                <span className="stat-label">
                    {title}
                </span>

                {Icon && (
                    <div className="stat-icon">
                        <Icon size={21} />
                    </div>
                )}
            </div>

            <div className="stat-value">
                {value}
            </div>

            {unit && (
                <p className="stat-unit">
                    {unit}
                </p>
            )}

        </article>
    );
}

export default StatCard;