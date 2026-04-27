const mysql = require("mysql2");
const bcrypt = require("bcrypt");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Haritej@123",
    database: "college"
});

db.connect(err => {
    if (err) {
        console.error("DB connection error:", err);
        process.exit(1);
    }

    console.log("Connected to DB. Checking for plaintext passwords...");

    db.query("SELECT * FROM web_registered", async (err, users) => {
        if (err) {
            console.error("Query error:", err);
            db.end();
            return;
        }
        let updatedCount = 0;
        
        for (const user of users) {
            if (!user.password.startsWith("$2b$") && !user.password.startsWith("$2a$")) {
                console.log(`Hashing password for username: ${user.username}...`);
                try {
                    const hashedPassword = await bcrypt.hash(user.password, 10);
                    await new Promise((resolve, reject) => {
                        db.query("UPDATE web_registered SET password = ? WHERE username = ?", 
                            [hashedPassword, user.username], 
                            (err) => err ? reject(err) : resolve()
                        );
                    });
                    updatedCount++;
                } catch (e) {
                    console.error(`Failed to hash password for ${user.username}`, e);
                }
            } else {
                console.log(`Username ${user.username} already has a hashed password.`);
            }
        }
        console.log(`Finished checking. Updated ${updatedCount} passwords to hashes.`);
        db.end();
    });
});
