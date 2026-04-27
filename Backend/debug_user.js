const mysql = require("mysql2");
const fs = require("fs");

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Haritej@123",
    database: "college"
});

const username = "1";
const password = "suresh@123";

db.connect(err => {
    if (err) {
        console.error("DB connection error:", err);
        process.exit(1);
    }

    console.log("Connected to DB. Checking user...");

    db.query("SELECT * FROM web_registered WHERE username = ?", [username], (err, webResult) => {
        if (err) {
            console.error("Error querying web_registered:", err);
            db.end();
            return;
        }

        const report = {
            web_registered: webResult,
            student_check: null,
            faculty_check: null
        };

        if (webResult.length > 0) {
            const user = webResult[0];
            const email = user.email;
            console.log(`Found user in web_registered: ${JSON.stringify(user)}`);

            if (email.endsWith("@student.nitandhra.ac.in")) {
                db.query("SELECT * FROM student WHERE email_id = ?", [email], (err, studentResult) => {
                    report.student_check = studentResult;
                    finishReport(report);
                });
            } else if (email.endsWith("@faculty.nitandhra.ac.in")) {
                db.query("SELECT * FROM fac_assign WHERE email_id = ?", [email], (err, facultyResult) => {
                    report.faculty_check = facultyResult;
                    finishReport(report);
                });
            } else {
                console.log("Email suffix does not match student or faculty domains.");
                finishReport(report);
            }
        } else {
            console.log("User not found in web_registered.");
            finishReport(report);
        }
    });
});

function finishReport(report) {
    fs.writeFileSync("user_debug_report.json", JSON.stringify(report, null, 2));
    console.log("Debug report saved to user_debug_report.json");
    db.end();
}
