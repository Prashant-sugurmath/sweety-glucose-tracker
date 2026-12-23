const jwt = require("jsonwebtoken");

function protect(req, res, next) {
    const authHeader = req.headers.authorization;

    if (
        typeof authHeader !== "string" ||
        !authHeader.startsWith("Bearer ")
    ) {
        return res.status(401).json({
            message: "Authentication required."
        });
    }

    const token = authHeader.slice(7).trim();

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET,
            {
                algorithms: ["HS256"]
            }
        );

        const userId = Number(decoded.sub);

        if (
            !Number.isSafeInteger(userId) ||
            userId <= 0 ||
            userId > 2147483647
        ) {
            return res.status(401).json({
                message: "Invalid authentication token."
            });
        }

        req.user = {
            id: userId
        };

        next();

    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                message: "Session expired. Please log in again."
            });
        }

        return res.status(401).json({
            message: "Invalid authentication token."
        });
    }
}

module.exports = protect;