function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validateRegister(req, res, next) {
    const { name, email, password } = req.body || {};

    if (
        typeof name !== "string" ||
        !name.trim() ||
        name.trim().length > 100
    ) {
        return res.status(400).json({
            message: "Please enter a valid name."
        });
    }

    if (
        typeof email !== "string" ||
        email.trim().length > 255 ||
        !isValidEmail(email.trim())
    ) {
        return res.status(400).json({
            message: "Please enter a valid email address."
        });
    }

    if (
        typeof password !== "string" ||
        password.length < 8 ||
        Buffer.byteLength(password, "utf8") > 72
    ) {
        return res.status(400).json({
            message:
                "Password must contain at least 8 characters and no more than 72 bytes."
        });
    }

    req.body.name = name.trim();
    req.body.email = email.trim().toLowerCase();

    next();
}

function validateLogin(req, res, next) {
    const { email, password } = req.body || {};

    if (
        typeof email !== "string" ||
        email.trim().length > 255 ||
        !isValidEmail(email.trim()) ||
        typeof password !== "string" ||
        !password ||
        Buffer.byteLength(password, "utf8") > 72
    ) {
        return res.status(400).json({
            message: "Please enter a valid email and password."
        });
    }

    req.body.email = email.trim().toLowerCase();

    next();
}

module.exports = {
    validateRegister,
    validateLogin
};