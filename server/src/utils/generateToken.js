const jwt = require("jsonwebtoken");

function generateToken(userId) {
    return jwt.sign(
        {
            sub: String(userId)
        },
        process.env.JWT_SECRET,
        {
            algorithm: "HS256",
            expiresIn: process.env.JWT_EXPIRES_IN || "1d"
        }
    );
}

module.exports = generateToken;