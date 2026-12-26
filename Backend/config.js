// Reads settings from Backend/.env so passwords never go into the code.
const path = require("path");

try {
    process.loadEnvFile(path.join(__dirname, ".env"));
} catch (err) {
    if (err.code !== "ENOENT") throw err;
    console.warn("Backend/.env not found. Copy .env.example to .env and fill it in.");
}

const { env } = process;

module.exports = {
    db: {
        host: env.DB_HOST || "localhost",
        port: Number(env.DB_PORT) || 3306,
        user: env.DB_USER || "root",
        password: env.DB_PASSWORD,
        database: env.DB_NAME || "college"
    },
    mail: {
        user: env.GMAIL_USER,
        pass: env.GMAIL_APP_PASSWORD
    }
};
