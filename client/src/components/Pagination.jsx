import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight
} from "lucide-react";

function Pagination({
    pagination,
    onPageChange,
    onLimitChange,
    loading = false
}) {
    if (!pagination) {
        return null;
    }

    const {
        currentPage,
        limit,
        totalRecords,
        totalPages,
        hasNextPage,
        hasPreviousPage
    } = pagination;

    const startRecord =
        totalRecords === 0
            ? 0
            : (currentPage - 1) * limit + 1;

    const endRecord = Math.min(
        currentPage * limit,
        totalRecords
    );

    return (
        <div className="pagination-container">

            <div className="pagination-info">
                Showing{" "}
                <strong>
                    {startRecord}–{endRecord}
                </strong>
                {" "}of{" "}
                <strong>{totalRecords}</strong>
                {" "}readings
            </div>

            <div className="pagination-controls">

                <label className="pagination-size">
                    <span>Rows per page:</span>

                    <select
                        value={limit}
                        disabled={loading}
                        onChange={(event) =>
                            onLimitChange(
                                Number(event.target.value)
                            )
                        }
                    >
                        <option value={5}>5</option>
                        <option value={10}>10</option>
                        <option value={20}>20</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                    </select>
                </label>

                <div className="pagination-buttons">

                    <button
                        type="button"
                        className="pagination-button"
                        disabled={
                            loading || !hasPreviousPage
                        }
                        onClick={() => onPageChange(1)}
                        aria-label="First page"
                        title="First page"
                    >
                        <ChevronsLeft size={18} />
                    </button>

                    <button
                        type="button"
                        className="pagination-button"
                        disabled={
                            loading || !hasPreviousPage
                        }
                        onClick={() =>
                            onPageChange(currentPage - 1)
                        }
                        aria-label="Previous page"
                        title="Previous page"
                    >
                        <ChevronLeft size={18} />
                    </button>

                    <span className="pagination-page">
                        Page{" "}
                        {totalPages === 0 ? 0 : currentPage}
                        {" "}of {totalPages}
                    </span>

                    <button
                        type="button"
                        className="pagination-button"
                        disabled={
                            loading || !hasNextPage
                        }
                        onClick={() =>
                            onPageChange(currentPage + 1)
                        }
                        aria-label="Next page"
                        title="Next page"
                    >
                        <ChevronRight size={18} />
                    </button>

                    <button
                        type="button"
                        className="pagination-button"
                        disabled={
                            loading || !hasNextPage
                        }
                        onClick={() =>
                            onPageChange(totalPages)
                        }
                        aria-label="Last page"
                        title="Last page"
                    >
                        <ChevronsRight size={18} />
                    </button>

                </div>
            </div>
        </div>
    );
}

export default Pagination;