const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const nodemailer = require("nodemailer");

const app = express();
app.use(express.json());
app.use(cors());


const db = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "Haritej@123",
    database: "college",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

db.getConnection((err, connection) => {
    if (err) {
        console.log("DB Error:", err);
        return;
    }
    console.log("Attendance server connected");
    connection.release();
});


const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: "gharitej27@gmail.com",
        pass: "cvbughpxzxujsqbj"
    }
});

app.post("/api/students", (req, res) => {

    const course_id = req.body.course_id;

    const sql = `
        SELECT s.student_id, s.roll_no, s.name
        FROM reg_sem r
        JOIN student s ON r.student_id = s.student_id
        WHERE r.course_id = ?
    `;

    db.query(sql, [course_id], (err, result) => {
        if (err) {
            console.log(err);
            return res.json([]);
        }
        res.json(result);
    });
});

app.post("/api/save-attendance", (req, res) => {

    const { course_id, absentStudents } = req.body;

    const localDate = new Date();
    localDate.setMinutes(localDate.getMinutes() - localDate.getTimezoneOffset());
    const date = localDate.toISOString().split('T')[0];

    const sql = "SELECT student_id FROM reg_sem WHERE course_id = ?";

    db.query(sql, [course_id], (err, students) => {
 
        if (err) {
            console.log(err);
            return res.json({ message: "DB error" });
        }
        const absentIds = (absentStudents || []).map(String);

        students.forEach(s => {
            let status = absentIds.includes(String(s.student_id))
                ? "Absent"
                : "Present";
            db.query(
                "INSERT INTO attendance(student_id, course_id, date, status) VALUES (?, ?, ?, ?) ON DUPLICATE KEY UPDATE status = VALUES(status)",
                [s.student_id, course_id, date, status],
                (insertErr) => {
                    if (insertErr) {
                        console.error("INSERT ERROR for student", s.student_id, ":", insertErr);
                    }
                }
            );
        });
        res.json({ message: "Attendance saved successfully" });
    });
});

app.post("/api/attendance-percentage", (req, res) => {

    const course_id = parseInt(req.body.course_id);
    const date = req.body.date;

    console.log("Received:", course_id, date);

    const sql = `
        SELECT 
            s.student_id,
            s.name,
            s.email_id,
            COUNT(*) AS total_classes,
            SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) AS present_count,
            ROUND(
                (SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) / COUNT(*)) * 100,
                2
            ) AS percentage
        FROM attendance a
        
        JOIN student s ON a.student_id = s.student_id
        WHERE a.course_id = ? AND a.date <= ?
        GROUP BY s.student_id
    `;

    db.query(sql, [course_id, date], async (err, result) => {

        if (err) {
            console.log("SQL ERROR:", err);
            return res.status(500).json({ error: "Database error" });
        }

        console.log("DB RESULT:", result);

        for (let student of result) {

            if (
                student.total_classes > 0 &&
                student.total_classes % 6 === 0 &&
                student.percentage < 75 &&
                student.email_id
            ) {
                const mailOptions = {
                    from: "gharitej27@gmail.com",
                    to: student.email_id,
                    subject: "⚠️ Low Attendance Warning",
                    text: `Dear ${student.name},

Your attendance is ${student.percentage}% after ${student.total_classes} classes.

Please improve your attendance.

Regards,
Faculty`
                };

                try {
                    await transporter.sendMail(mailOptions);
                    console.log("Email sent to:", student.email_id);
                } catch (error) {
                    console.log("Mail error:", error);
                }
            }
        }

        res.json(result);
    });
});

/* DAILY ATTENDANCE DETAILS */
app.post("/api/get-attendance", (req, res) => {

    const { roll_no, course_id } = req.body;

    const sql = `
        SELECT a.date, a.status
        FROM attendance a
        JOIN student s ON a.student_id = s.student_id
        WHERE s.roll_no = ? AND a.course_id = ?
        ORDER BY a.date
    `;

    db.query(sql, [roll_no, course_id], (err, result) => {

        if (err) {
            console.log("DB ERROR:", err);
            return res.status(500).json([]);
        }

        res.json(result);
    });
});

/* START SERVER */
app.listen(4001, () => {
    console.log("Server running on port 4001");
});