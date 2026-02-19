const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors({
    origin: "http://127.0.0.1:5500"
}));

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Haritej@123",
    database: "college"
});

db.connect(err => {
    if (err) {
        console.log("DB Error:", err);
        return;
    }
    console.log("MySQL connected (Faculty Server)");
});

app.post("/api/faculty-courses", (req, res) => {
   const fac_id = req.body.fac_id;
   if (!fac_id) {
        return res.json([]);
    }
   const sql = `
        SELECT c.course_id, c.course_name, c.semester
        FROM fac_assign f
        JOIN course c ON f.course_id = c.course_id
        WHERE f.fac_id = ?
    `;
db.query(sql, [fac_id], (err, result) => {
        if (err) {
            console.log("DB Error:", err);
            return res.json([]);
        }
        res.json(result);
    });
});

app.listen(4000, () => {
    console.log("Faculty server running on port 4000");
});
