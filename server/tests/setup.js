const path = require("path");
const dotenv = require("dotenv");

const result = dotenv.config({
    path: path.resolve(__dirname, "../.env.test"),
    override: true
});

if (result.error) {
    throw new Error("Unable to load .env.test");
}

process.env.NODE_ENV = "test";