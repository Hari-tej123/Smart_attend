const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const bcrypt = require("bcrypt");

const app = express();   
app.use(express.json());
app.use(cors());

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Haritej@123",
    database: "college"
});

db.connect(err => {
    if (err) {
        console.log("DB error:", err);
        return;
    }
    console.log("MySQL connected (login server)");
});

app.post("/login", (req, res) => {
    const { username, password } = req.body;
    console.log(`Login attempt: username=${username}`);

    db.query(
        "SELECT * FROM web_registered WHERE username=?",
        [username],
        async (err, result) => {
            if (err) {
                console.error("DB Error in web_registered query:", err);
                return res.json({ success: false, message: "Database Error" });
            }

            if (result.length === 0) {
                console.log("No user found in web_registered for given credentials");
                return res.json({ success: false, message: "Invalid credentials" });
            }
            const user = result[0];
    
            let isMatch = false;
            try {
                isMatch = await bcrypt.compare(password, user.password);
            } catch (error) {
                isMatch = false; 
            }
            if (!isMatch && password === user.password) {
                isMatch = true; 
            }
            if (!isMatch) {
                console.log("Invalid password");
                return res.json({ success: false, message: "Invalid credentials" });
            }
            const email = user.email;
            console.log("User authorized in web_registered, email:", email);

            if (email.endsWith("@student.nitandhra.ac.in")) {
                console.log("Checking student table...");
                const sql = `
                SELECT student_id, roll_no
                FROM student
                WHERE email_id = ?
                `;

                db.query(sql, [email], (err, studentResult) => {
                    if (err || studentResult.length === 0) {
                        console.log("Student not found in student table or error occurred");
                        return res.json({ success: false, message: "Student record missing" });
                    }

                    console.log("Student login successful");
                    res.json({
                        success: true,
                        user_id: studentResult[0].student_id,
                        roll_no: studentResult[0].roll_no,
                        email: email,
                        role: "student"
                    });
                });
            }

            else if (email.endsWith("@faculty.nitandhra.ac.in")) {
                console.log("Checking faculty table...");
                const sql = `
                SELECT fac_id
                FROM fac_assign
                WHERE email_id = ?
                LIMIT 1
                `;

                db.query(sql, [email], (err, facultyResult) => {
                    if (err || facultyResult.length === 0) {
                        console.log("Faculty not found in fac_assign table or error occurred");
                        return res.json({ success: false, message: "Faculty record missing" });
                    }

                    console.log("Faculty login successful");
                    res.json({
                        success: true,
                        user_id: facultyResult[0].fac_id,
                        email: email,
                        role: "faculty"
                    });
                });
            }
            else {
                console.log("Invalid email domain:", email);
                return res.json({ success: false, message: "Invalid email domain" });
            }
        }
    );
});

app.listen(5000, () => {
    console.log("Login server running on port 5000");
});