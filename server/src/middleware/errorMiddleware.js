function notFound(req, res, next) {
    res.status(404).json({
        message: "Route not found"
    });
}

function errorHandler(err, req, res, next) {
    if (res.headersSent) {
        return next(err);
    }

    const candidate = err.statusCode || err.status;

    const statusCode =
        Number.isInteger(candidate) &&
        candidate >= 400 &&
        candidate <= 599
            ? candidate
            : 500;

    if (statusCode >= 500) {
        console.error(err.message);
    }

    res.status(statusCode).json({
        message: statusCode >= 500
            ? "Internal server error"
            : err.message
    });
}

module.exports = {
    notFound,
    errorHandler
};